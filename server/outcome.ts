import type { CommandReply, CommandValue, MemberId, RejectCode, RoomEvent } from '../src/online/protocol.ts'
import type { OnlineGame } from '../src/core/online/types.ts'
import type { MemberRow, RoomDatabase, RoomRow, StoredLine } from './roomDatabase.ts'

export interface RoomContext {
  db: RoomDatabase
  room: RoomRow
  game: OnlineGame | null
  members: MemberRow[]
  online: ReadonlySet<MemberId>
  now: number
  beforeGameSave?: () => void
}

export interface Outcome {
  reject?: RejectCode
  retryAfterMs?: number
  value?: CommandValue
  // the member who takes this connection
  seated?: MemberId
  // the member whose connections are closed
  removed?: { memberId: MemberId; reason: 'left' | 'removed' }
  settled?: { memberId: MemberId; reply: CommandReply }
  lines: StoredLine[]
  changesView: boolean
}

export function rejectWith(reject: RejectCode, retryAfterMs?: number): Outcome {
  return { reject, ...(retryAfterMs !== undefined && { retryAfterMs }), lines: [], changesView: false }
}

export function logPublic({ db, now }: RoomContext, event: RoomEvent): StoredLine {
  return db.addLine('public', { kind: 'event', event }, now)
}
