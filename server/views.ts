import type { ChannelId, ChannelLine, Entrance, LineCursor, RoomSettings, RoomView } from '../src/online/protocol.ts'
import { canReadLine, getChannelAccess, type ChannelAccess, type Viewer } from './channels.ts'
import type { MemberRow, RoomRow, StoredLine } from './roomDatabase.ts'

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

export function pickMissedLines(
  room: RoomRow,
  viewer: Viewer,
  lines: readonly StoredLine[],
  cursor: LineCursor,
): ChannelLine[] {
  const getAccess = createAccessLookup(room, viewer)
  const lastPositions = new Map<ChannelId, number>()
  for (const { position, line } of lines) {
    if (cursor[line.channel] === line.id && canReadLine(getAccess(line.channel), position)) {
      lastPositions.set(line.channel, position)
    }
  }
  return lines
    .filter(({ position, line }) => {
      const lastPosition = lastPositions.get(line.channel) ?? -1
      return getAccess(line.channel).readable.some(
        (range) =>
          position >= range.from && position <= range.to
          && (position > lastPosition || range.grantedAt > lastPosition),
      )
    })
    .map(({ line }) => line)
}

function createAccessLookup(room: RoomRow, viewer: Viewer): (channel: ChannelId) => ChannelAccess {
  const known = new Map<ChannelId, ChannelAccess>()
  return (channel) => {
    const access = known.get(channel) ?? getChannelAccess(room.phase, viewer, channel)
    known.set(channel, access)
    return access
  }
}
