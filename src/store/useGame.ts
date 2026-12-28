import type { Game, GameState } from '../core/types.ts'
import { useGameStore } from './gameStore.ts'

export function useGame(): { game: Game; state: GameState } {
  const game = useGameStore((store) => store.game)
  const state = useGameStore((store) => store.state)
  if (!game || !state) throw new Error('No game is open')
  return { game, state }
}
