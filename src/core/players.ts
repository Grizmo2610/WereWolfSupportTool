import { getFaction, type RoleId } from './roles/roleIds.ts'
import type { GameState, PlayerState } from './types.ts'

export function getPlayer(state: GameState, id: string): PlayerState {
  const player = state.players[id]
  if (!player) throw new Error(`Unknown player ${id}`)
  return player
}

export function listPlayers(state: GameState): PlayerState[] {
  return state.seatOrder.map((id) => getPlayer(state, id))
}

export function isInPlay(player: PlayerState): boolean {
  return player.life !== 'dead'
}

export function isWolf(player: PlayerState): boolean {
  return player.roleId !== null && getFaction(player.roleId) === 'wolf'
}

export function listHolders(state: GameState, roles: readonly RoleId[]): PlayerState[] {
  return listPlayers(state).filter((player) => player.roleId !== null && roles.includes(player.roleId))
}

export function updatePlayer(state: GameState, id: string, changes: Partial<PlayerState>): GameState {
  return { ...state, players: { ...state.players, [id]: { ...getPlayer(state, id), ...changes } } }
}
