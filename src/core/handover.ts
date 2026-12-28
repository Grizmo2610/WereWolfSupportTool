import type { Handover } from './types.ts'

export function startDeal(seatOrder: readonly string[]): Handover {
  return dealTo(seatOrder[0])
}

export function dealToNext(seatOrder: readonly string[], playerId: string): Handover {
  return dealTo(seatOrder[seatOrder.indexOf(playerId) + 1])
}

// after a reload or a step back nobody knows who holds the phone, so only the host may go on
export function lockHandover(handover: Handover): Handover {
  return handover.screen === 'deal' ? handover : { screen: 'return' }
}

function dealTo(playerId: string | undefined): Handover {
  return playerId === undefined ? { screen: 'return' } : { screen: 'deal', playerId }
}
