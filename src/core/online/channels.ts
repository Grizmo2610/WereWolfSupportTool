import { isInPlay, isUnknownToPack, isWolf, listHolders, listPlayers } from '../players.ts'
import type { RoleId } from '../roles/roleIds.ts'
import type { GameState, PlayerState, TurnId } from '../types.ts'
import { change, readCore, say, type Run } from './run.ts'
import type { ChannelId, ChannelLine, Membership, OnlineGame, OnlinePhase, PlayerId, ReadRange, Viewer } from './types.ts'

// roles whose holders pick something at night in a turn of their own
export const CHOOSING_ROLE_IDS: readonly RoleId[] = [
  'seer', 'mystic_seer', 'clairvoyant', 'detective', 'guard', 'priest', 'witch', 'huntress', 'sorcerer', 'old_hag',
  'stand_in', 'trail_reader', 'monk', 'tamer', 'wolf_seer', 'silver_wolf', 'solo_killer', 'cult_leader', 'saboteur', 'arsonist',
]

const DEAD_WRITE_PHASES: ReadonlySet<OnlinePhase> = new Set<OnlinePhase>([
  'night', 'resolving', 'dawn', 'discussion', 'vote', 'mayor', 'vote_result',
])
const PUBLIC_WRITE_PHASES: ReadonlySet<OnlinePhase> = new Set<OnlinePhase>(['discussion', 'vote', 'mayor', 'vote_result'])

const WHOLE_CHANNEL: ReadRange = { from: 0, to: null, grantedAt: 0 }

// the phase whose content is on screen while the game is paused or waits for a save
export function getShownPhase({ phase, pausedFrom, saveRetry }: OnlineGame): OnlinePhase {
  if (phase === 'paused' && pausedFrom) return pausedFrom.phase
  return phase === 'error' && saveRetry ? saveRetry.phase : phase
}

export function hasJoinedPackTonight(state: OnlineGame, player: PlayerState): boolean {
  return player.roleId === 'trained_wolf' &&
    (state.submissions[player.id] ?? []).some(({ task, choice, locked }) => task === 'trained_wolf' && locked && choice?.side === 'wolf')
}

export function isInPack(state: OnlineGame, core: GameState, player: PlayerState): boolean {
  if (!isInPlay(player)) return false
  if (hasJoinedPackTonight(state, player)) return true
  // the fang wolf goes to sleep as soon as the first night is over
  const isFangResting = player.roleId === 'fang_wolf' && !player.fangAwake && core.phase !== 'night'
  return core.round > 0 && isWolf(player) && !isUnknownToPack(core, player) && !isFangResting
}

export function listPack(state: OnlineGame, core: GameState): PlayerState[] {
  return listPlayers(core).filter((player) => isInPack(state, core, player))
}

export function listSharers(core: GameState, roleId: TurnId): PlayerState[] {
  if (core.round === 0 || roleId === 'wolf_pack' || !CHOOSING_ROLE_IDS.includes(roleId)) return []
  const holders = listHolders(core, [roleId]).filter(isInPlay)
  return holders.length > 1 ? holders : []
}

type Place = Pick<Membership, 'playerId' | 'channel' | 'whole'>

function listPlaces(state: OnlineGame, core: GameState): Place[] {
  const place = (channel: ChannelId, whole = false) => ({ id }: PlayerState): Place => ({ playerId: id, channel, whole })
  return [
    ...listPack(state, core).map(place('pack')),
    // the dead read their channel from the start of the game
    ...listPlayers(core).filter((player) => !isInPlay(player)).map(place('dead', true)),
    ...(core.round > 0 ? listHolders(core, ['spirit_caller']).filter(isInPlay).map(place('dead')) : []),
    ...CHOOSING_ROLE_IDS.flatMap((roleId) => listSharers(core, roleId).map(place(`role:${roleId}`))),
  ]
}

const isSamePlace = (one: Place, other: Place) =>
  one.playerId === other.playerId && one.channel === other.channel && one.whole === other.whole

export function syncMemberships(run: Run) {
  const places = listPlaces(run.state, run.core)
  const open = run.state.memberships.filter(({ to }) => to === null)
  const left = open.filter((membership) => !places.some((place) => isSamePlace(membership, place)))
  const joined = places.filter((place) => !open.some((membership) => isSamePlace(membership, place)))
  // those who leave are gone, and those who join are not there yet, when the others hear about a departure
  closeMemberships(run, left)
  announceMoves(run, 'left', left.filter(isMoveAnnounced))
  openMemberships(run, joined)
  announceMoves(run, 'joined', joined.filter(isMoveAnnounced))
}

// a living spirit caller comes and goes without a word
const isMoveAnnounced = ({ channel, whole }: Place) => channel !== 'dead' || whole

function closeMemberships(run: Run, left: readonly Membership[]) {
  const { lineCount: to, memberships } = run.state
  if (left.length > 0) change(run, { memberships: memberships.map((one) => (left.includes(one) ? { ...one, to } : one)) })
}

function openMemberships(run: Run, places: readonly Place[]) {
  const { lineCount, memberships } = run.state
  const opened = places.map((place) => ({ ...place, from: place.whole ? 0 : lineCount, to: null, grantedAt: lineCount }))
  if (opened.length > 0) change(run, { memberships: [...memberships, ...opened] })
}

function announceMoves(run: Run, kind: 'joined' | 'left', moves: readonly Pick<Place, 'playerId' | 'channel'>[]) {
  for (const channel of new Set(moves.map((move) => move.channel))) {
    say(run, channel, { kind, playerIds: moves.filter((move) => move.channel === channel).map(({ playerId }) => playerId) })
  }
}

export function listReadRanges(state: OnlineGame, viewer: Viewer, channel: ChannelId): ReadRange[] {
  if (state.phase === 'end' || channel === 'public') return [WHOLE_CHANNEL]
  if (viewer.kind === 'spectator') return channel === 'dead' ? [WHOLE_CHANNEL] : []
  if (channel === `private:${viewer.id}`) return [WHOLE_CHANNEL]
  return state.memberships
    .filter((membership) => membership.playerId === viewer.id && membership.channel === channel)
    .map(({ from, to, grantedAt }) => ({ from, to, grantedAt }))
}

export function canRead(state: OnlineGame, viewer: Viewer, line: Pick<ChannelLine, 'channel' | 'order'>): boolean {
  return listReadRanges(state, viewer, line.channel).some(({ from, to }) => line.order >= from && (to === null || line.order < to))
}

export function canWrite(state: OnlineGame, viewer: Viewer, channel: ChannelId): boolean {
  if (state.phase === 'end') return channel === 'public'
  if (viewer.kind === 'spectator') return false
  const core = readCore(state.game)
  const player = core.players[viewer.id]
  if (!player) return false
  if (channel === 'public') return PUBLIC_WRITE_PHASES.has(state.phase) && canSpeak(core, player)
  if (channel === 'dead' && !isInPlay(player)) return DEAD_WRITE_PHASES.has(state.phase)
  return state.phase === 'night' && !channel.startsWith('private:') && isMember(state, viewer.id, channel)
}

function canSpeak(core: GameState, player: PlayerState): boolean {
  if (isInPlay(player)) return !core.day?.muted.includes(player.id)
  return player.roleId === 'ghost' && core.day?.clue === undefined
}

function isMember(state: OnlineGame, playerId: PlayerId, channel: ChannelId): boolean {
  return state.memberships.some((membership) =>
    membership.playerId === playerId && membership.channel === channel && membership.to === null)
}

export function listReadableChannels(state: OnlineGame, viewer: Viewer): ChannelId[] {
  const ownChannels: ChannelId[] = viewer.kind === 'player' ? [`private:${viewer.id}`] : ['dead']
  const known = state.phase === 'end'
    ? [...Object.keys(state.toldRoles).map((id): ChannelId => `private:${id}`), 'dead' as const, ...state.memberships.map(({ channel }) => channel)]
    : [...ownChannels, ...state.memberships.filter(({ playerId }) => viewer.kind === 'player' && playerId === viewer.id).map(({ channel }) => channel)]
  return [...new Set<ChannelId>(['public', ...known])]
}

export function listWritableChannels(state: OnlineGame, viewer: Viewer): ChannelId[] {
  return listReadableChannels(state, viewer).filter((channel) => canWrite(state, viewer, channel))
}

// the name behind a spirit caller's line stays hidden until the game is over
export function getHiddenAuthor(state: OnlineGame, order: number): PlayerId | undefined {
  return state.phase === 'end' ? state.maskedAuthors[order] : undefined
}
