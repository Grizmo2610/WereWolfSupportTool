import { dealRoles } from './deal.ts'
import { buildTurns, getCurrentTurn, getOpeningStage, getRoleToAssign } from './night.ts'
import { listPlayers, updatePlayer } from './players.ts'
import { resolveNight } from './resolver.ts'
import type { RoleId } from './roles/roleIds.ts'
import { isSeatOrderAllowed } from './seats.ts'
import type { DayState, GameEvent, GameSetup, GameState, NightState } from './types.ts'
import { findWinner } from './win.ts'

export function createInitialState(setup: GameSetup): GameState {
  const dealt = setup.mode === 'no-card' ? dealRoles(setup) : new Map<string, RoleId>()
  const seated = [...setup.players].sort((first, second) => first.seat - second.seat)
  return {
    setup,
    phase: 'setup',
    round: 0,
    players: Object.fromEntries(
      seated.map(({ id, name }) => [id, { id, name, roleId: dealt.get(id) ?? null, life: 'alive', usedAbilities: [] }]),
    ),
    seatOrder: seated.map((player) => player.id),
    night: null,
    day: null,
    winner: null,
    status: 'active',
  }
}

export function replay(setup: GameSetup, events: readonly GameEvent[]): GameState {
  return events.reduce(applyEvent, createInitialState(setup))
}

export function applyEvent(state: GameState, event: GameEvent): GameState {
  switch (event.type) {
    case 'start_night':
      return startNight(state)
    case 'assign_role':
      return assignRole(state, event.data.roleId, event.targetIds)
    case 'night_action':
      return recordAction(state, event)
    case 'skip_action':
      return updateNight(state, { stage: 'done' })
    case 'next_turn':
      return openTurn(state, (state.night?.turnIndex ?? 0) + 1)
    case 'resolve_night':
      return finishNight(state)
    case 'start_discussion':
      return updateDay(state, { step: 'discuss' })
    case 'start_vote':
      return updateDay(state, { step: 'vote' })
    case 'lynch':
      return lynch(state, event.targetIds[0])
    case 'reorder_seats':
      return isSeatOrderAllowed(state, event.data.seatOrder) ? { ...state, seatOrder: event.data.seatOrder } : state
    case 'end_game':
      return { ...state, status: 'finished' }
    case 'cancel_game':
      return { ...state, status: 'cancelled' }
  }
}

function startNight(state: GameState): GameState {
  const next: GameState = { ...state, phase: 'night', round: state.round + 1, day: null }
  const night: NightState = { turns: buildTurns(next), turnIndex: 0, stage: 'done', actions: {} }
  return openTurn({ ...next, night }, 0)
}

function openTurn(state: GameState, turnIndex: number): GameState {
  const next = updateNight(state, { turnIndex })
  const turn = getCurrentTurn(next)
  return turn ? updateNight(next, { stage: getOpeningStage(next, turn) }) : next
}

function assignRole(state: GameState, roleId: RoleId, ids: string[]): GameState {
  const next = ids.reduce((current, id) => updatePlayer(current, id, { roleId }), state)
  const turn = getCurrentTurn(next)
  if (!turn) return next
  return updateNight(next, { stage: getRoleToAssign(next, turn) ? 'assign' : getOpeningStage(next, turn) })
}

function recordAction(state: GameState, event: Extract<GameEvent, { type: 'night_action' }>): GameState {
  if (!state.night) return state
  const { actorIds, targetIds, data } = event
  const actions = { ...state.night.actions, [data.turn]: { ...data, actorIds, targetIds } }
  return updateNight(state, { actions, stage: 'done' })
}

function finishNight(state: GameState): GameState {
  const { state: resolved, deaths } = resolveNight(assignVillagers(state))
  const day: DayState = { step: 'announce', announced: deaths, lynched: [] }
  const next: GameState = { ...resolved, phase: 'day', night: null, day }
  return { ...next, winner: findWinner(next) }
}

// with cards, whoever nobody claimed by the end of night 1 holds a plain villager card
function assignVillagers(state: GameState): GameState {
  return listPlayers(state)
    .filter((player) => player.roleId === null)
    .reduce((current, player) => updatePlayer(current, player.id, { roleId: 'villager' }), state)
}

function lynch(state: GameState, targetId: string | undefined): GameState {
  if (targetId === undefined) return updateDay(state, { step: 'result', lynched: [] })
  const next = updatePlayer(state, targetId, { life: 'dead' })
  const winner = findWinner(next)
  return { ...updateDay(next, { step: 'result', lynched: [{ playerId: targetId, cause: 'lynch' }] }), winner }
}

function updateNight(state: GameState, changes: Partial<NightState>): GameState {
  return state.night ? { ...state, night: { ...state.night, ...changes } } : state
}

function updateDay(state: GameState, changes: Partial<DayState>): GameState {
  return state.day ? { ...state, day: { ...state.day, ...changes } } : state
}
