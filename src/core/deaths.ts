import { usesWolfCubLynch } from './options.ts'
import { clearWound, getPlayer, isInPlay, updatePlayer } from './players.ts'
import { getNeighbors } from './seats.ts'
import type { StandIn } from './standIn.ts'
import type { Death, DeathCause, GameState } from './types.ts'

// one cause per player: the first one that reaches them
export type DeathCauses = Map<string, DeathCause>

export function addDeath(state: GameState, causes: DeathCauses, id: string, cause: DeathCause, savedId?: string) {
  if (id !== savedId && !causes.has(id) && getPlayer(state, id).life === 'alive' && !isWardedFrom(state, id, cause)) {
    causes.set(id, cause)
  }
}

// the monk's blessing stops every death of the night except fire
function isWardedFrom(state: GameState, id: string, cause: DeathCause): boolean {
  return state.phase === 'night' && cause !== 'fire' && getPlayer(state, id).warded === true
}

// something that happens to a player tonight, which the stand-in takes over for the chosen one
export function addNightDeath(
  state: GameState,
  causes: DeathCauses,
  id: string,
  cause: DeathCause,
  savedId?: string,
  standIn?: StandIn,
) {
  if (id !== standIn?.targetId) return addDeath(state, causes, id, cause, savedId)
  // saving or blessing the chosen one stops it, while saving the stand-in does not
  if (id !== savedId && !isWardedFrom(state, id, cause)) addDeath(state, causes, standIn.actorId, cause)
}

// a Map also visits entries added while it is being read, so this runs until nobody new dies
export function spreadDeaths(state: GameState, causes: DeathCauses, savedId?: string, standIn?: StandIn) {
  for (const id of causes.keys()) {
    const { roleId, markedTarget } = getPlayer(state, id)
    const add = (otherId: string, cause: DeathCause) => addNightDeath(state, causes, otherId, cause, savedId, standIn)
    // nobody can take over a death of grief
    state.couples.filter((couple) => couple.includes(id)).flat()
      .forEach((lover) => addDeath(state, causes, lover, 'couple', savedId))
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
  let next = state.setup.delayedBites && getPlayer(state, id).doomedRound !== undefined ? clearWound(state, id) : state
  if (getPlayer(next, id).rustRound !== undefined) next = updatePlayer(next, id, { rustRound: undefined })
  return updatePlayer(next, id, { life })
}

export function scheduleWolfCubDeath(state: GameState, causes: DeathCauses, timing: 'resolve_night' | 'day' | 'start_night'): GameState {
  if (![...causes.keys()].some((id) => getPlayer(state, id).roleId === 'wolf_cub')) return state
  if (usesWolfCubLynch(state.setup.options)) {
    return { ...state, doubleLynchRound: state.round + (timing === 'resolve_night' ? 0 : 1) }
  }
  return { ...state, doubleBiteRound: state.round + (timing === 'start_night' ? 0 : 1) }
}
