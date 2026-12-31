import { getPlayer, isWolf, listPlayers, winsWithWolves } from './players.ts'
import type { RoleId } from './roles/roleIds.ts'
import type { GameState, PlayerState, Winner } from './types.ts'

// while one of these lives, neither the village nor the pack has won
const THIRD_SIDE_ROLES: readonly RoleId[] = ['solo_killer', 'arsonist', 'cult_leader', 'hoodlum']

// a new Cupid may still pair the last two players, which beats every other win
export function awaitsLastCouple(state: GameState): boolean {
  const living = listPlayers(state).filter((player) => player.life === 'alive')
  // online a new Cupid may already be dead without knowing, and then the last two are not theirs to join
  const isCupid = (id: string) => !state.setup.online || getPlayer(state, id).life === 'alive'
  const pairing = (state.bonus?.turn.id === 'cupid' && isCupid(state.bonus.playerId)) ||
    state.notices.some((notice) => notice.roleId === 'cupid' && isCupid(notice.playerId))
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
  const { thirdSideRules } = state.setup
  if (thirdSideRules && living.length === 0) return 'nobody'
  if (living.some((player) => hasHoodlumWon(state, player))) return 'hoodlum'
  // the two killers cannot share a win, so they play on until one of them is gone
  if (living.length <= 2 && has('solo_killer') !== has('arsonist')) return has('solo_killer') ? 'solo_killer' : 'arsonist'
  if (has('cult_leader') && living.every((player) => player.inCult || player.roleId === 'cult_leader')) return 'cult_leader'
  // the silver wolf wins alone, and as the last wolf it does not yet count as the pack winning
  if (living.length === 1 && has('silver_wolf')) return 'silver_wolf'
  const loneSilver = wolves.length === 1 && wolves[0]?.roleId === 'silver_wolf'
  const contested = thirdSideRules === true && THIRD_SIDE_ROLES.some(has)
  if (!contested && wolves.length > 0 && !loneSilver && wolves.length >= living.length - wolves.length) {
    return wolves.length === 1 && wolves[0]?.roleId === 'lone_wolf' ? 'lone_wolf' : 'wolf'
  }
  return wolves.length === 0 && !contested && !has('solo_killer') && !has('vampire') ? 'village' : null
}

function hasHoodlumWon(state: GameState, player: PlayerState): boolean {
  return player.roleId === 'hoodlum' &&
    player.hoodlumTargets?.every((id) => getPlayer(state, id).life !== 'alive') === true
}

export function listAlsoWinners(state: GameState): PlayerState[] {
  const { winner } = state
  if (!winner) return []
  const packWon = winner === 'wolf' || winner === 'lone_wolf'
  return listPlayers(state).filter((player) =>
    (player.life === 'alive' && player.roleId === 'saboteur') ||
    // wolf allies win with the pack, dead or alive
    (packWon && !isWolf(player) && winsWithWolves(player)))
}
