import { listHolders } from './players.ts'
import type { GameState, PlayerState } from './types.ts'

// the living bounty hunter who may fire now, one shot a day until the ammo is lost with the role
export function getBountyShooter(state: GameState, shooterId?: string): PlayerState | undefined {
  if (state.phase !== 'day' || state.status !== 'active' || state.winner || state.shotRound === state.round) return undefined
  return listHolders(state, ['bounty_hunter'])
    .find((player) => player.life === 'alive' && (shooterId === undefined || player.id === shooterId))
}

// a player who is secretly dead still sits at the table, so they can be shot at too
export function canShootAt(state: GameState, targetId: string, shooterId?: string): boolean {
  const shooter = getBountyShooter(state, shooterId)
  const target = state.players[targetId]
  return shooter !== undefined && target !== undefined && target.id !== shooter.id && target.life !== 'dead'
}
