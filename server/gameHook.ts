import type { RejectCode, RoomSettings } from '../src/online/protocol.ts'
import type { MemberRow } from './roomDatabase.ts'

export interface GameStart {
  players: MemberRow[]
  settings: RoomSettings
  now: number
}

// TODO: part 2 creates the game with src/core/online/ here, stores it, and opens the first step with a new step id.
// It runs inside the transaction of the host command, so the game and the answer are saved together.
export function startGame(_start: GameStart): RejectCode | null {
  return 'not_available'
}

// TODO: part 2 runs the failed step again here when the host asks for it in the `error` phase
export function retryFailedSave(): RejectCode | null {
  return 'not_available'
}

// TODO: part 2 returns the deadline of the open step; the room alarm takes the nearest due time
export function getGameDueTime(): number | null {
  return null
}
