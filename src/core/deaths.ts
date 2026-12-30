import { usesWolfCubLynch } from './options.ts'
import { clearWound, getPlayer, isInPlay, updatePlayer } from './players.ts'
import { getNeighbors } from './seats.ts'
import type { Death, DeathCause, GameState } from './types.ts'

// one cause per player: the first one that reaches them
export type DeathCauses = Map<string, DeathCause>

export function addDeath(state: GameState, causes: DeathCauses, id: string, cause: DeathCause, savedId?: string) {
  if (id !== savedId && !causes.has(id) && getPlayer(state, id).life === 'alive') causes.set(id, cause)
}

// a Map also visits entries added while it is being read, so this runs until nobody new dies
export function spreadDeaths(state: GameState, causes: DeathCauses, savedId?: string) {
  for (const id of causes.keys()) {
    const { roleId, markedTarget } = getPlayer(state, id)
    const add = (otherId: string, cause: DeathCause) => addDeath(state, causes, otherId, cause, savedId)
    state.couples.filter((couple) => couple.includes(id)).flat().forEach((lover) => add(lover, 'couple'))
    if (roleId === 'hunter' && markedTarget !== undefined) add(markedTarget, 'hunter')
    if (roleId === 'terrorist') {
      const isStanding = (otherId: string) => isInPlay(getPlayer(state, otherId)) && !causes.has(otherId)
      getNeighbors(state.seatOrder, id, isStanding).forEach((neighbor) => add(neighbor, 'terrorist'))
    }
  }
}

export function listDeaths(state: GameState, causes: DeathCauses): Death[] {
  return [...causes].map(([playerId, cause]) => ({ playerId, roleId: getPlayer(state, playerId).roleId, cause }))
}

export function markDeath(state: GameState, id: string, life: 'dead' | 'pending'): GameState {
  const next = state.setup.delayedBites && getPlayer(state, id).doomedRound !== undefined ? clearWound(state, id) : state
  return updatePlayer(next, id, { life })
}

export function scheduleWolfCubDeath(state: GameState, causes: DeathCauses, timing: 'resolve_night' | 'day' | 'start_night'): GameState {
  if (![...causes.keys()].some((id) => getPlayer(state, id).roleId === 'wolf_cub')) return state
  if (usesWolfCubLynch(state.setup.options)) {
    return { ...state, doubleLynchRound: state.round + (timing === 'resolve_night' ? 0 : 1) }
  }
  return { ...state, doubleBiteRound: state.round + (timing === 'start_night' ? 0 : 1) }
}
