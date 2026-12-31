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
  if (room.host_id && online.has(room.host_id)) {
    if (room.host_offline_since !== null) db.setHostOfflineSince(null)
    return []
  }
  if (room.host_id && room.host_offline_since === null) {
    db.setHostOfflineSince(now)
    return []
  }
  if (room.host_id && now < (room.host_offline_since ?? now) + handoverMs) return []

  const nextHost = findNextHost(members, room.host_id, online)
  return nextHost ? [giveHostTo(context, nextHost)] : []
}

export function getHandoverTime({ room, members, online }: RoomContext, handoverMs: number): number | null {
  if (room.host_offline_since === null || !findNextHost(members, room.host_id, online)) return null
  return room.host_offline_since + handoverMs
}
