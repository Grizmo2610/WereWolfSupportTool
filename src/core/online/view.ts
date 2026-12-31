import { isVoteImmune } from '../day.ts'
import { getPlayer, isInPlay, listPlayers } from '../players.ts'
import type { GameState, PlayerState } from '../types.ts'
import { listAlsoWinners } from '../win.ts'
import { getShownPhase, isInPack, listPack, listReadableChannels, listSharers, listWritableChannels } from './channels.ts'
import { canVote, findCandidate, hasShot, listRelics } from './dayFlow.ts'
import { readCore } from './run.ts'
import { describeTask, findSubmission, listTasks } from './tasks.ts'
import type { ClientView, EndView, OnlineGame, OwnView, PlayerId, PlayerView, Slot, Viewer } from './types.ts'

// every field is named here on purpose: nothing of the state may reach a device by accident
export function getView(state: OnlineGame, viewer: Viewer): ClientView {
  const core = readCore(state.game)
  const you = viewer.kind === 'player' ? core.players[viewer.id] : undefined
  const isTableOpen = state.phase !== 'end' && you !== undefined && isInPlay(you)
  return {
    gameId: state.gameId,
    stepId: state.stepId,
    phase: state.phase,
    pausedFrom: state.pausedFrom ? { phase: state.pausedFrom.phase, remainingMs: state.pausedFrom.remainingMs } : null,
    round: core.round,
    deadline: state.deadline,
    settings: { ...state.settings },
    options: { ...core.setup.options },
    roleCounts: { ...core.setup.roleCounts },
    players: listPlayers(core).map((player) => describePlayer(state, core, player)),
    you: you ? describeOwn(state, you) : null,
    tasks: isTableOpen ? describeTasks(state, core, you.id) : [],
    pack: isTableOpen && isInPack(state, core, you) ? describePack(state, core) : null,
    sharedRole: isTableOpen ? describeSharers(state, core, you) : null,
    lynchesLeft: core.day?.lynchesLeft ?? null,
    vote: isTableOpen ? describeVote(state, core, you.id) : null,
    shot: isTableOpen ? describeShot(state, core, you) : null,
    mayor: describeMayor(state, core, isTableOpen ? you : undefined),
    relic: isTableOpen ? describeRelic(state, core, you.id) : null,
    readable: listReadableChannels(state, viewer),
    writable: listWritableChannels(state, viewer),
    end: state.phase === 'end' ? describeEnd(state, core) : null,
  }
}

function describePlayer(state: OnlineGame, core: GameState, { id, life }: PlayerState): PlayerView {
  const isDead = life === 'dead'
  const card = state.shownCards.find(({ playerId }) => playerId === id)
  return {
    id,
    seat: core.seatOrder.indexOf(id),
    dead: isDead,
    muted: !isDead && core.day?.muted.includes(id) === true,
    voteless: !isDead && core.day?.voteless.includes(id) === true,
    ...(card && { card: { roleId: card.roleId, round: card.round } }),
  }
}

// a swap may still move the card of someone who has died, which would show them the role of a living player
function describeOwn(state: OnlineGame, player: PlayerState): OwnView {
  const { id } = player
  const roleId = state.toldRoles[id] ?? 'villager'
  const isHolding = isInPlay(player)
  const mark = state.marks[id]
  return {
    playerId: id,
    roleId: isHolding ? player.roleId ?? 'villager' : roleId,
    usedAbilities: isHolding || player.roleId === roleId ? [...player.usedAbilities] : [],
    bonds: state.bonds.filter(({ ids }) => ids.includes(id)).map(({ kind, ids }) => ({ kind, ids: [...ids] })),
    // these lists go on growing with whoever takes over the role
    ...(isHolding && player.roleId === 'cult_leader' && { recruitedIds: [...state.landed.recruited] }),
    ...(isHolding && player.roleId === 'arsonist' && { dousedIds: [...state.landed.doused] }),
    ...(mark && mark.roleId === roleId && { markedIds: [...mark.targetIds] }),
  }
}

function describeTasks(state: OnlineGame, core: GameState, playerId: PlayerId): ClientView['tasks'] {
  return listTasks(state, core, playerId).map((task) => describeTask(state, core, playerId, task))
}

// who is in the pack, never which kind of wolf anyone is
function describePack(state: OnlineGame, core: GameState): ClientView['pack'] {
  const memberIds = listPack(state, core).map(({ id }) => id)
  const votes = memberIds.flatMap((playerId) => {
    const choice = core.night ? findSubmission(state, playerId, 'wolf_pack')?.choice : undefined
    return choice ? [{ playerId, targetIds: [...choice.targetIds] }] : []
  })
  return { memberIds, votes }
}

function describeSharers(state: OnlineGame, core: GameState, { roleId }: PlayerState): ClientView['sharedRole'] {
  const sharers = roleId === null ? [] : listSharers(core, roleId)
  if (roleId === null || sharers.length === 0) return null
  const choices = core.night ? sharers.map(({ id }) => {
    const submission = findSubmission(state, id, roleId)
    return { playerId: id, choice: submission?.choice ?? null, chosen: submission !== undefined }
  }) : []
  return { roleId, memberIds: sharers.map(({ id }) => id), choices }
}

function describeVote(state: OnlineGame, core: GameState, playerId: PlayerId): ClientView['vote'] {
  if (getShownPhase(state) !== 'vote') return null
  const slots = listPlayers(core).map((player): Slot => {
    if (!isInPlay(player)) return { playerId: player.id, lock: 'dead' }
    return isVoteImmune(core, player.id) ? { playerId: player.id, lock: 'prince_shown' } : { playerId: player.id }
  })
  return { canVote: canVote({ core }, playerId), slots, ballot: state.ballots[playerId] ?? null }
}

function describeShot(state: OnlineGame, core: GameState, { id, roleId }: PlayerState): ClientView['shot'] {
  const phase = getShownPhase(state)
  if (roleId !== 'bounty_hunter' || (phase !== 'discussion' && phase !== 'vote')) return null
  const slots = listPlayers(core).map((player): Slot => {
    if (!isInPlay(player)) return { playerId: player.id, lock: 'dead' }
    return player.id === id ? { playerId: id, lock: 'self' } : { playerId: player.id }
  })
  return { canShoot: !hasShot({ core, state }, id), slots }
}

function describeMayor(state: OnlineGame, core: GameState, you: PlayerState | undefined): ClientView['mayor'] {
  if (getShownPhase(state) !== 'mayor') return null
  const isMayor = you?.roleId === 'mayor'
  const isKnown = state.verdict?.kind === 'player' || isMayor
  return {
    ...(isKnown && { candidateId: findCandidate({ core }, state.verdict) ?? null }),
    canPardon: isMayor && !you.usedAbilities.includes('mayor'),
    pardoned: isMayor && state.pardonTried.includes(you.id),
  }
}

function describeRelic(state: OnlineGame, core: GameState, playerId: PlayerId): ClientView['relic'] {
  const candidates = listRelics({ core, state }, playerId)
  if (!candidates) return null
  const choice = state.relicChoice?.playerId === playerId ? state.relicChoice.fromId : undefined
  return { candidates: candidates.map(({ fromId, roleId }) => ({ fromId, roleId })), choice }
}

function describeEnd(state: OnlineGame, core: GameState): EndView {
  return {
    winner: core.winner,
    alsoWinnerIds: listAlsoWinners(core).map(({ id }) => id),
    roles: core.seatOrder.map((id) => {
      const { roleId, previousRoles = [] } = getPlayer(core, id)
      return { playerId: id, roleId: roleId ?? 'villager', previousRoles: [...previousRoles] }
    }),
    game: state.game,
  }
}
