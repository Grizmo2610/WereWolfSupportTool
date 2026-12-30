import { countInDeck } from './turns.ts'
import { listHolders } from './players.ts'
import type { GameState, RelicOffer } from './types.ts'

// from night 2 the keeper is called every night, so an empty call gives nothing away
export function buildRelicOffer(state: GameState): RelicOffer | null {
  const holders = listHolders(state, ['relic_keeper'])
  if (state.round < 2 || (countInDeck(state, 'relic_keeper') === 0 && holders.length === 0)) return null
  const keeper = holders.find((player) => player.life === 'alive')
  const mayTake = keeper !== undefined && !state.couples.some((couple) => couple.includes(keeper.id))
  return { playerId: keeper?.id ?? null, candidates: mayTake ? state.hanged : [] }
}

export function canTakeRelic(state: GameState, fromId: string): boolean {
  return state.relicOffer?.candidates.some((candidate) => candidate.fromId === fromId) ?? false
}
