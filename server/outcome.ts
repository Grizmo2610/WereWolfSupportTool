import type { CommandValue, MemberId, RejectCode, RoomEvent } from '../src/online/protocol.ts'
import type { MemberRow, RoomDatabase, RoomRow, StoredLine } from './roomDatabase.ts'

export interface RoomContext {
  db: RoomDatabase
  room: RoomRow
  members: MemberRow[]
  online: ReadonlySet<MemberId>
  now: number
}

export interface Outcome {
  reject?: RejectCode
  retryAfterMs?: number
  value?: CommandValue
  // the member who takes this connection
  seated?: MemberId
  // the member whose connections are closed
  removed?: { memberId: MemberId; reason: 'left' | 'removed' }
  lines: StoredLine[]
  changesView: boolean
}

export function rejectWith(reject: RejectCode, retryAfterMs?: number): Outcome {
  return { reject, ...(retryAfterMs !== undefined && { retryAfterMs }), lines: [], changesView: false }
}

export function logPublic({ db, now }: RoomContext, event: RoomEvent): StoredLine {
  return db.addLine('public', { kind: 'event', event }, now)
}
