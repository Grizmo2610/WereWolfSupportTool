import { isWolf, listPlayers } from './players.ts'
import type { GameState, Winner } from './types.ts'

export function findWinner(state: GameState): Winner | null {
  const living = listPlayers(state).filter((player) => player.life === 'alive')
  const wolves = living.filter(isWolf).length
  if (wolves === 0) return 'village'
  return wolves >= living.length - wolves ? 'wolf' : null
}
