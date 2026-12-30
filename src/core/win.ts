import { isWolf, listPlayers } from './players.ts'
import type { RoleId } from './roles/roleIds.ts'
import type { GameState, PlayerState, Winner } from './types.ts'

// a new Cupid may still pair the last two players, which beats every other win
export function awaitsLastCouple(state: GameState): boolean {
  const living = listPlayers(state).filter((player) => player.life === 'alive')
  const pairing = state.bonus?.turn.id === 'cupid' || state.notices.some((notice) => notice.roleId === 'cupid')
  return pairing && living.length === 2 && !living.some(({ id }) => state.couples.some((couple) => couple.includes(id)))
}

export function settleWinner(state: GameState): GameState {
  return { ...state, winner: awaitsLastCouple(state) ? null : findWinner(state) }
}

// checked from top to bottom, so the first match wins a tie
export function findWinner(state: GameState, foolHanged = false): Winner | null {
  const living = listPlayers(state).filter((player) => player.life === 'alive')
  const has = (roleId: RoleId) => living.some((player) => player.roleId === roleId)
  const wolves = living.filter(isWolf)

  if (living.length === 2 && state.couples.some((couple) => living.every(({ id }) => couple.includes(id)))) return 'couple'
  if (living.length === 2 && living.every((player) => player.roleId === 'twin')) return 'twin'
  if (foolHanged) return 'fool'
  if (living.length <= 2 && has('solo_killer')) return 'solo_killer'
  if (has('cult_leader') && living.every((player) => player.inCult || player.roleId === 'cult_leader')) return 'cult_leader'
  // the silver wolf wins alone, and as the last wolf it does not yet count as the pack winning
  if (living.length === 1 && has('silver_wolf')) return 'silver_wolf'
  const loneSilver = wolves.length === 1 && wolves[0]?.roleId === 'silver_wolf'
  if (wolves.length > 0 && !loneSilver && wolves.length >= living.length - wolves.length) {
    return wolves.length === 1 && wolves[0]?.roleId === 'lone_wolf' ? 'lone_wolf' : 'wolf'
  }
  return wolves.length === 0 && !has('solo_killer') && !has('vampire') ? 'village' : null
}

export function listAlsoWinners(state: GameState): PlayerState[] {
  return state.winner ? listPlayers(state).filter((player) => player.life === 'alive' && player.roleId === 'saboteur') : []
}
