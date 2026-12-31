import { listReadableChannels, listReadRanges } from '../src/core/online/index.ts'
import type { OnlineGame } from '../src/core/online/types.ts'
import type { ChannelId, MemberId, MemberKind } from '../src/online/protocol.ts'
import { gameViewer } from './gameHook.ts'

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
}

const NO_ACCESS: ChannelAccess = { readable: [] }
const WHOLE_CHANNEL: ReadRange = { from: 0, to: Number.MAX_SAFE_INTEGER, grantedAt: 0 }

export function getChannelAccess(game: OnlineGame | null, viewer: Viewer, channel: ChannelId): ChannelAccess {
  if (game) return {
    readable: listReadRanges(game, gameViewer(viewer), channel).map(({ from, to, grantedAt }) =>
      ({ from, to: to === null ? Number.MAX_SAFE_INTEGER : to - 1, grantedAt })),
  }
  if (channel !== 'public') return NO_ACCESS
  return { readable: [WHOLE_CHANNEL] }
}

export function listChannels(game: OnlineGame | null, viewer: Viewer): ChannelId[] {
  return game ? listReadableChannels(game, gameViewer(viewer)) : ['public']
}

export function canReadLine(access: ChannelAccess, position: number): boolean {
  return access.readable.some((range) => position >= range.from && position <= range.to)
}
