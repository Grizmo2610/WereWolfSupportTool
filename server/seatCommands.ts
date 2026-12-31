import {
  MAX_ROOM_PLAYERS,
  type HostCommand,
  type MemberId,
  type RoomSettings,
  type SeatCommandBody,
  type StepRef,
} from '../src/online/protocol.ts'
import { cleanChatText } from '../src/online/parseMessage.ts'
import { getNameKey } from './doorCommands.ts'
import { runGameInput, startGame } from './gameHook.ts'
import { findNextHost, giveHostTo } from './host.ts'
import { logPublic, rejectWith, type Outcome, type RoomContext } from './outcome.ts'
import type { MemberRow } from './roomDatabase.ts'
import { createResetCode } from './secrets.ts'

const PASSWORD_RESET_WINDOW_MS = 10 * 60 * 1000

export function runSeatCommand(context: RoomContext, member: MemberRow, command: StepRef & SeatCommandBody): Outcome {
  const { room } = context
  if (command.type === 'leave') return leaveRoom(context, member)
  if (command.gameId !== room.game_id) return rejectWith('stale_game')
  if (command.type === 'chat' || command.type === 'play') {
    if (context.game && member.kind === 'player') {
      const action = command.type === 'play' ? command.action : { type: 'chat', channel: command.channel, text: command.text } as const
      return runGameInput(context, { type: 'player', gameId: command.gameId, stepId: command.stepId, playerId: member.id, action })
    }
    if (command.type === 'chat') return sendChat(context, member, command)
    return rejectWith('not_allowed')
  }
  if (command.stepId !== room.step_id) return rejectWith('stale_step')
  if (command.type === 'set_profile') return setProfile(context, member, command)
  return room.host_id === member.id ? runHostCommand(context, member, command.command, command) : rejectWith('not_host')
}

function sendChat(
  { db, room, now }: RoomContext,
  member: MemberRow,
  { channel, text }: Extract<SeatCommandBody, { type: 'chat' }>,
): Outcome {
  if (channel !== 'public' || (room.phase !== 'lobby' && room.phase !== 'end')) return rejectWith('not_allowed')
  const clean = cleanChatText(text)
  if (clean === null) return rejectWith('invalid')
  const author = { memberId: member.id, name: member.name, avatar: member.avatar }
  return { lines: [db.addLine(channel, { kind: 'chat', author, text: clean }, now)], changesView: false }
}

function setProfile(
  context: RoomContext,
  member: MemberRow,
  { name, avatar }: Extract<SeatCommandBody, { type: 'set_profile' }>,
): Outcome {
  const { db, room, members } = context
  if (room.phase !== 'lobby') return rejectWith('game_running')
  const nameKey = getNameKey(name)
  if (members.some((other) => other.id !== member.id && other.name_key === nameKey)) return rejectWith('name_taken')
  db.setProfile(member.id, name, nameKey, avatar)
  const isRenamed = name !== member.name
  const lines = isRenamed ? [logPublic(context, { code: 'member_renamed', name: member.name, newName: name })] : []
  return { lines, changesView: true }
}

function leaveRoom(context: RoomContext, member: MemberRow): Outcome {
  const { db, room, members, online } = context
  const removed = { memberId: member.id, reason: 'left' } as const
  // during a game the seat stays and counts as a lost connection
  if (room.phase !== 'lobby' && room.phase !== 'end') return { removed, lines: [], changesView: false }

  freeSeat(context, member)
  const lines = [logPublic(context, { code: 'member_left', name: member.name, kind: member.kind })]
  if (member.id === room.host_id) {
    const nextHost = findNextHost(members, member.id, online)
    if (nextHost) lines.push(giveHostTo(context, nextHost))
    else db.setHost(null)
  }
  return { removed, lines, changesView: true }
}

function runHostCommand(context: RoomContext, host: MemberRow, command: HostCommand, { gameId, stepId }: StepRef): Outcome {
  switch (command.name) {
    case 'set_settings':
      return setSettings(context, command.settings)
    case 'set_seat_order':
      return setSeatOrder(context, command.order)
    case 'start':
      return startGame(context)
    case 'return_to_lobby':
      if (context.room.phase !== 'end') return rejectWith('not_allowed')
      context.db.promoteSpectators(MAX_ROOM_PLAYERS)
      context.db.returnToLobby()
      return { lines: [], changesView: true }
    case 'add_time':
    case 'open_vote':
    case 'pause':
    case 'resume':
    case 'cancel':
    case 'retry_save':
      return runGameInput(context, { type: 'host', gameId, stepId, command: command.name })
    default:
      return runMemberCommand(context, host, command.name, command.memberId)
  }
}

function runMemberCommand(
  context: RoomContext,
  host: MemberRow,
  name: Extract<HostCommand, { memberId: MemberId }>['name'],
  memberId: MemberId,
): Outcome {
  const target = context.members.find((member) => member.id === memberId)
  if (!target) return rejectWith('unknown_member')
  if (name === 'allow_password_reset') {
    const resetCode = createResetCode()
    context.db.allowPasswordReset(target.id, resetCode, context.now + PASSWORD_RESET_WINDOW_MS)
    const lines = [logPublic(context, { code: 'password_reset_allowed', name: target.name })]
    return { value: { resetCode }, lines, changesView: true }
  }
  if (target.id === host.id) return rejectWith('not_allowed')
  if (name === 'transfer_host') {
    if (target.kind !== 'player') return rejectWith('not_allowed')
    return { lines: [giveHostTo(context, target)], changesView: true }
  }
  if (context.room.phase !== 'lobby' && context.room.phase !== 'end') return rejectWith('game_running')
  freeSeat(context, target)
  return {
    removed: { memberId: target.id, reason: 'removed' },
    lines: [logPublic(context, { code: 'member_removed', name: target.name, kind: target.kind })],
    changesView: true,
  }
}

function setSettings({ db, room }: RoomContext, settings: RoomSettings): Outcome {
  if (room.phase !== 'lobby') return rejectWith('game_running')
  db.setSettings(settings)
  return { lines: [], changesView: true }
}

function setSeatOrder({ db, room, members }: RoomContext, order: MemberId[]): Outcome {
  if (room.phase !== 'lobby') return rejectWith('game_running')
  const players = members.filter((member) => member.kind === 'player')
  const isComplete = order.length === players.length && players.every((player) => order.includes(player.id))
  if (!isComplete) return rejectWith('seat_order_outdated')
  db.setSeats(order)
  return { lines: [], changesView: true }
}

function freeSeat({ db, members }: RoomContext, leaving: MemberRow) {
  db.removeMember(leaving.id)
  db.setSeats(members.filter((member) => member.kind === 'player' && member.id !== leaving.id).map((member) => member.id))
}
