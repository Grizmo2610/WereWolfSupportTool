import type { ChannelId, MemberId, MemberKind, RoomPhase } from '../src/online/protocol.ts'

export interface Viewer {
  id: MemberId
  kind: MemberKind
}

// positions are the room-wide order of lines and never leave the server
export interface ReadRange {
  from: number
  to: number
  // where the right was given: a later grant of older lines is sent again to someone who read past them
  grantedAt: number
}

export interface ChannelAccess {
  readable: ReadRange[]
  canWrite: boolean
}

const NO_ACCESS: ChannelAccess = { readable: [], canWrite: false }
const WHOLE_CHANNEL: ReadRange = { from: 0, to: Number.MAX_SAFE_INTEGER, grantedAt: 0 }

// the only place that decides who reads or writes a channel: used for chat, for log lines and for resuming.
// Part 2 answers for a running game here from the memberships kept by src/core/online/.
export function getChannelAccess(phase: RoomPhase, _viewer: Viewer, channel: ChannelId): ChannelAccess {
  if (channel !== 'public') return NO_ACCESS
  return { readable: [WHOLE_CHANNEL], canWrite: phase === 'lobby' }
}

// every channel this person has read or may read, so resuming looks at no other line
export function listChannels(_phase: RoomPhase, _viewer: Viewer): ChannelId[] {
  return ['public']
}

export function canReadLine(access: ChannelAccess, position: number): boolean {
  return access.readable.some((range) => position >= range.from && position <= range.to)
}
