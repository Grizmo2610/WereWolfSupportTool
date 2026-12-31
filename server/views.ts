import type { ChannelId, ChannelLine, Entrance, LineCursor, RoomSettings, RoomView } from '../src/online/protocol.ts'
import { canReadLine, getChannelAccess, listChannels, type ChannelAccess, type Viewer } from './channels.ts'
import type { MemberRow, RoomDatabase, RoomRow, StoredLine } from './roomDatabase.ts'

export function buildView(room: RoomRow, members: readonly MemberRow[], youId: string, now: number): RoomView {
  return {
    code: room.code,
    gameId: room.game_id,
    stepId: room.step_id,
    phase: room.phase,
    hostId: room.host_id,
    youId,
    members: members.map(({ id, kind, name, avatar, seat, label, reset_until }) => ({
      id, kind, name, avatar, seat, label, canResetPassword: reset_until !== null && now < reset_until,
    })),
    settings: JSON.parse(room.settings) as RoomSettings,
  }
}

export function buildEntrance(room: RoomRow, members: readonly MemberRow[]): Entrance {
  const playerCount = members.filter((member) => member.kind === 'player').length
  return {
    code: room.code,
    gameId: room.game_id,
    stepId: room.step_id,
    phase: room.phase,
    hostName: members.find((member) => member.id === room.host_id)?.name ?? null,
    playerCount,
    spectatorCount: members.length - playerCount,
    takenNames: members.map((member) => member.name),
  }
}

export function pickReadableLines(room: RoomRow, viewer: Viewer, lines: readonly StoredLine[]): ChannelLine[] {
  const getAccess = createAccessLookup(room, viewer)
  return lines
    .filter(({ position, line }) => canReadLine(getAccess(line.channel), position))
    .map(({ line }) => line)
}

export function getMissedLines(db: RoomDatabase, room: RoomRow, viewer: Viewer, cursor: LineCursor): ChannelLine[] {
  const missed = new Map<number, ChannelLine>()
  for (const channel of listChannels(room.phase, viewer)) {
    const access = getChannelAccess(room.phase, viewer, channel)
    const lastPosition = getCursorPosition(db, channel, access, cursor[channel])
    for (const { from, to, grantedAt } of access.readable) {
      const start = grantedAt > lastPosition ? from : Math.max(from, lastPosition + 1)
      for (const { position, line } of db.getLines(channel, start, to)) missed.set(position, line)
    }
  }
  return [...missed].sort(([a], [b]) => a - b).map(([, line]) => line)
}

function getCursorPosition(
  db: RoomDatabase,
  channel: ChannelId,
  access: ChannelAccess,
  lineId: string | undefined,
): number {
  const position = lineId === undefined ? null : db.findLinePosition(channel, lineId)
  return position !== null && canReadLine(access, position) ? position : -1
}

function createAccessLookup(room: RoomRow, viewer: Viewer): (channel: ChannelId) => ChannelAccess {
  const known = new Map<ChannelId, ChannelAccess>()
  return (channel) => {
    const access = known.get(channel) ?? getChannelAccess(room.phase, viewer, channel)
    known.set(channel, access)
    return access
  }
}
