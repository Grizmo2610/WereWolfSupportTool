import type { MemberId } from '../src/online/protocol.ts'
import { logPublic, type RoomContext } from './outcome.ts'
import type { MemberRow, StoredLine } from './roomDatabase.ts'

export function findNextHost(
  members: readonly MemberRow[],
  hostId: MemberId | null,
  online: ReadonlySet<MemberId>,
): MemberRow | null {
  const players = members.filter((member) => member.kind === 'player')
  const hostIndex = players.findIndex((player) => player.id === hostId)
  const afterHost = [...players.slice(hostIndex + 1), ...players.slice(0, hostIndex + 1)]
  return afterHost.find((player) => player.id !== hostId && online.has(player.id)) ?? null
}

export function giveHostTo(context: RoomContext, member: MemberRow): StoredLine {
  context.db.setHost(member.id)
  return logPublic(context, { code: 'host_changed', name: member.name })
}

export function checkHostPresence(context: RoomContext, handoverMs: number): StoredLine[] {
  const { db, room, members, online, now } = context
  const isHostOnline = room.host_id !== null && online.has(room.host_id)
  const isGraceOver = room.host_id === null
    || (room.host_offline_since !== null && now >= room.host_offline_since + handoverMs)
  if (!isGraceOver) {
    if (isHostOnline && room.host_offline_since !== null) db.setHostOfflineSince(null)
    if (!isHostOnline && room.host_offline_since === null) db.setHostOfflineSince(now)
    return []
  }

  const nextHost = findNextHost(members, room.host_id, online)
  if (nextHost) return [giveHostTo(context, nextHost)]
  // an old host who comes back first is the first player to return, so a host who waits alone keeps the room
  db.setHost(isHostOnline ? room.host_id : null)
  return []
}

export function getHandoverTime({ room }: RoomContext, handoverMs: number): number | null {
  return room.host_offline_since === null ? null : room.host_offline_since + handoverMs
}
