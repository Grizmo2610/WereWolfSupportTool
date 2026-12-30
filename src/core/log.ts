import { findSpiritCaller, getLynchVictimId } from './day.ts'
import { getUndoEvent } from './game.ts'
import { getCurrentTurn, getTurnResult, listDoused, type TurnResult } from './night.ts'
import { getPlayer, listHolders, listPlayers } from './players.ts'
import { applyEvent, createInitialState, replay } from './reducer.ts'
import type { RoleId } from './roles/roleIds.ts'
import type { ChosenSide, Death, DeathCause, Game, GameEvent, GameState, TamingDirection, TurnId, Winner } from './types.ts'

export type LogLine =
  | { kind: 'start_night'; round: number }
  | { kind: 'resolve_night'; round: number }
  | { kind: 'assign'; roleId: RoleId; names: string[] }
  | { kind: 'target'; turn: TurnId; names: string[]; convert?: boolean; extra?: string; result?: TurnResult }
  | { kind: 'hidden_target'; turn: TurnId }
  | { kind: 'side_choice'; side: ChosenSide }
  | { kind: 'burn'; names: string[] }
  | { kind: 'tame'; direction: TamingDirection; name?: string }
  | { kind: 'witch'; saved?: string; poisoned?: string }
  | { kind: 'skip'; turn: TurnId }
  | { kind: 'deaths'; deaths: { name: string; cause: DeathCause }[] }
  | { kind: 'start_discussion' }
  | { kind: 'start_vote' }
  | { kind: 'lynch'; name?: string; spared: boolean; followers: string[]; tie?: boolean; mayor?: string }
  | { kind: 'spirit_reveal'; name: string }
  | { kind: 'spirit_ask'; name: string; answer: boolean }
  | { kind: 'ghost_clue'; clue: string }
  | { kind: 'ghost_death'; name: string }
  | { kind: 'shot'; shooter: string; target: string; hit: boolean; followers: string[] }
  // no name: a fake call, which only the undo button mentions
  | { kind: 'relic'; name?: string; roleId?: RoleId; skipped: boolean }
  | { kind: 'role_change'; name: string; roleId: RoleId }
  | { kind: 'notice_done' }
  | { kind: 'reorder_seats' }
  | { kind: 'winner'; winner: Winner }
  | { kind: 'cancelled' }

export interface LogSection {
  phase: GameState['phase']
  round: number
  lines: LogLine[]
}

const HIDDEN_KINDS: ReadonlySet<LogLine['kind']> = new Set<LogLine['kind']>(['start_night', 'start_discussion', 'start_vote', 'notice_done'])

export function buildLog(game: Game): LogSection[] {
  const sections: LogSection[] = []
  let state = createInitialState(game)
  for (const event of game.events) {
    const before = state
    state = applyEvent(before, event)
    const line = describeEvent(before, event)
    const isFakeCall = line?.kind === 'relic' && line.name === undefined
    const lines = line && !HIDDEN_KINDS.has(line.kind) && !isFakeCall ? [line] : []
    if (event.type === 'resolve_night' || event.type === 'start_night') lines.push(...describeRoleChanges(before, state))
    if (state.winner && !before.winner) lines.push({ kind: 'winner', winner: state.winner })
    // what happens as a night starts belongs to that night
    addLines(sections, event.type === 'start_night' ? state : event, lines)
  }
  return sections
}

function describeRoleChanges(before: GameState, after: GameState): LogLine[] {
  return listPlayers(after).flatMap(({ id, name, roleId, previousRoles }): LogLine[] => {
    if (roleId === null) return []
    const player = getPlayer(before, id)
    const priorCount = player.previousRoles?.length ?? 0
    if (after.setup.delayedBites && previousRoles && previousRoles.length > priorCount) {
      return [...previousRoles.slice(priorCount + 1), roleId].map((role) => ({ kind: 'role_change', name, roleId: role }))
    }
    return roleId !== (player.roleId ?? 'villager') ? [{ kind: 'role_change', name, roleId }] : []
  })
}

function addLines(sections: LogSection[], { phase, round }: Pick<LogSection, 'phase' | 'round'>, lines: LogLine[]) {
  if (lines.length === 0) return
  const last = sections.at(-1)
  if (last && last.phase === phase && last.round === round) last.lines.push(...lines)
  else sections.push({ phase, round, lines })
}

export function describeEvent(before: GameState, event: GameEvent): LogLine | null {
  const nameOf = (id: string) => getPlayer(before, id).name
  switch (event.type) {
    case 'start_night':
      return { kind: 'start_night', round: before.round + 1 }
    case 'assign_role':
      return { kind: 'assign', roleId: event.data.roleId, names: event.targetIds.map(nameOf) }
    case 'night_action':
      return describeAction(before, event, nameOf)
    case 'bonus_action':
      return { kind: 'target', turn: event.data.turn, names: event.targetIds.map(nameOf) }
    case 'skip_action':
    case 'bonus_skip':
      return { kind: 'skip', turn: event.data.turn }
    case 'resolve_night':
      return { kind: 'deaths', deaths: describeDeaths(applyEvent(before, event).day?.announced ?? [], nameOf) }
    case 'lynch':
      return describeLynch(before, event, nameOf)
    case 'spirit_reveal':
      return { kind: 'spirit_reveal', name: findSpiritCaller(before)?.name ?? '' }
    case 'spirit_ask':
      return { kind: 'spirit_ask', name: nameOf(event.targetIds[0] ?? ''), answer: event.data.answer }
    case 'ghost_clue':
      return { kind: 'ghost_clue', clue: event.data.clue }
    case 'bounty_shot':
      return describeShot(before, event, nameOf)
    case 'relic_take':
    case 'relic_skip':
      return describeRelic(before, event, nameOf)
    case 'start_discussion':
    case 'start_vote':
    case 'notice_done':
    case 'reorder_seats':
      return { kind: event.type }
    case 'cancel_game':
      return { kind: 'cancelled' }
    case 'next_turn': {
      const ghost = getCurrentTurn(before)?.id === 'ghost' ? listHolders(before, ['ghost'])[0] : undefined
      return ghost ? { kind: 'ghost_death', name: ghost.name } : null
    }
    case 'end_game':
      return null
  }
}

function describeAction(
  before: GameState,
  event: Extract<GameEvent, { type: 'night_action' }>,
  nameOf: (id: string) => string,
): LogLine {
  const { data } = event
  if (data.turn === 'witch') {
    return { kind: 'witch', saved: data.save && nameOf(data.save), poisoned: data.poison && nameOf(data.poison) }
  }
  if (data.side !== undefined) return { kind: 'side_choice', side: data.side }
  if (data.burn) return { kind: 'burn', names: listDoused(before).map(({ name }) => name) }
  // the app may have drawn the target itself
  const targetIds = applyEvent(before, event).night?.actions[data.turn]?.targetIds ?? []
  if (data.direction !== undefined) return { kind: 'tame', direction: data.direction, name: targetIds.map(nameOf)[0] }
  const result = getTurnResult(before, data.turn, targetIds)
  const extra = data.extraBite === undefined ? undefined : nameOf(data.extraBite)
  return { kind: 'target', turn: data.turn, names: targetIds.map(nameOf), convert: data.convert, extra, result }
}

function describeLynch(
  before: GameState,
  event: Extract<GameEvent, { type: 'lynch' }>,
  nameOf: (id: string) => string,
): LogLine {
  const targetId = getLynchVictimId(before, event.targetIds[0], event.data?.tie)
  const after = applyEvent(before, event)
  const known = new Set(before.pendingDeaths.map(({ playerId }) => playerId))
  const mayorId = after.day?.lastLynch?.pardonedBy
  return {
    kind: 'lynch',
    tie: event.data?.tie,
    mayor: mayorId === undefined ? undefined : nameOf(mayorId),
    name: targetId === undefined ? undefined : nameOf(targetId),
    spared: after.day?.lastLynch?.spared ?? false,
    followers: after.pendingDeaths.filter(({ playerId }) => !known.has(playerId)).map(({ playerId }) => nameOf(playerId)),
  }
}

function describeShot(before: GameState, event: GameEvent, nameOf: (id: string) => string): LogLine | null {
  const after = applyEvent(before, event)
  const shot = after.day?.lastShot
  if (!shot) return null
  const known = new Set(before.pendingDeaths.map(({ playerId }) => playerId))
  return {
    kind: 'shot',
    shooter: nameOf(shot.shooterId),
    target: nameOf(shot.targetId),
    hit: shot.hit,
    followers: after.pendingDeaths.filter(({ playerId }) => !known.has(playerId)).map(({ playerId }) => nameOf(playerId)),
  }
}

function describeRelic(before: GameState, event: GameEvent, nameOf: (id: string) => string): LogLine {
  const { playerId, candidates } = before.relicOffer ?? { playerId: null, candidates: [] }
  const name = playerId !== null && candidates.length > 0 ? nameOf(playerId) : undefined
  const roleId = candidates.find(({ fromId }) => fromId === event.targetIds[0])?.roleId
  return { kind: 'relic', name, roleId, skipped: event.type === 'relic_skip' }
}

function describeDeaths(deaths: Death[], nameOf: (id: string) => string) {
  return deaths.map(({ playerId, cause }) => ({ name: nameOf(playerId), cause }))
}

export function describeUndo(game: Game): LogLine | null {
  const event = getUndoEvent(game)
  if (event?.type === 'resolve_night') return { kind: event.type, round: event.round }
  // the undo label must not name the wolf the tamer reached
  if (event?.type === 'night_action' && (event.data.turn === 'tamer' || isVictimHidden(game))) return { kind: 'hidden_target', turn: event.data.turn }
  return event ? describeEvent(replay(game, game.events.slice(0, event.seq - 1)), event) : null
}

function isVictimHidden(game: Game): boolean {
  const state = replay(game, game.events)
  return getCurrentTurn(state)?.id === 'witch' && state.night?.stage !== 'done' && !game.options.witch_sees_victim
}
