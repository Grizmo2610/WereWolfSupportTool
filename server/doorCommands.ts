import { toNameKey } from '../src/core/setup.ts'
import { MAX_ROOM_PLAYERS, MAX_ROOM_SPECTATORS, type CommandBody, type MemberKind } from '../src/online/protocol.ts'
import { logPublic, rejectWith, type Outcome, type RoomContext } from './outcome.ts'
import type { MemberRow } from './roomDatabase.ts'
import { createId, hashPassword, hashSeatKey, isRightPassword } from './secrets.ts'

const MAX_PASSWORD_FAILURES = 5
const PASSWORD_LOCK_MS = 10 * 60 * 1000
// these characters change how a name is drawn little or not at all, so they do not make it a different name
const INVISIBLE_JOINERS = /\u200c|\u200d|\ufe0e|\ufe0f/gu

type JoinCommand = Extract<CommandBody, { type: 'join' }>
type ClaimCommand = Extract<CommandBody, { type: 'claim_seat' }>

export interface Visitor {
  address: string
  label: string | null
}

export function getNameKey(name: string): string {
  return toNameKey(name.replace(INVISIBLE_JOINERS, ''))
}

export function joinRoom(context: RoomContext, command: JoinCommand, visitor: Visitor): Outcome {
  const { db, room, members, now } = context
  const nameKey = getNameKey(command.name)
  if (command.as === 'player' && room.phase !== 'lobby') return rejectWith('game_running')
  if (members.some((member) => member.name_key === nameKey)) return rejectWith('name_taken')
  const sameKind = members.filter((member) => member.kind === command.as).length
  if (sameKind >= getCapacity(command.as)) return rejectWith(command.as === 'player' ? 'room_full' : 'spectators_full')

  const member: MemberRow = {
    id: createId(),
    kind: command.as,
    name: command.name,
    name_key: nameKey,
    avatar: command.avatar,
    seat: command.as === 'player' ? sameKind : null,
    label: visitor.label,
    password: hashPassword(command.password),
    key_hash: hashSeatKey(command.seatKey),
    reset_until: null,
    joined_at: now,
  }
  db.addMember(member)
  const lines = [logPublic(context, { code: 'member_joined', name: member.name, kind: member.kind })]
  if (member.kind === 'player' && members.every((other) => other.kind !== 'player')) db.setHost(member.id)
  return { seated: member.id, lines, changesView: true }
}

export function claimSeat(context: RoomContext, command: ClaimCommand, visitor: Visitor): Outcome {
  const { db, members, now } = context
  const nameKey = getNameKey(command.name)
  const member = members.find((candidate) => candidate.name_key === nameKey)
  if (!member) return rejectWith('wrong_password')

  const isReset = member.reset_until !== null && now < member.reset_until
  if (!isReset) {
    const rejected = checkPassword(context, member, command.password, visitor.address)
    if (rejected) return rejected
  }
  db.setSeatKey(member.id, hashSeatKey(command.seatKey))
  if (!isReset) return { seated: member.id, lines: [], changesView: false }

  db.setPassword(member.id, hashPassword(command.password))
  return {
    seated: member.id,
    lines: [logPublic(context, { code: 'password_reset_done', name: member.name })],
    changesView: true,
  }
}

function checkPassword({ db, now }: RoomContext, member: MemberRow, password: string, address: string): Outcome | null {
  const stored = db.getPasswordFailures(member.id, address)
  const failures = stored && now < stored.since + PASSWORD_LOCK_MS ? stored : null
  if (failures && failures.count >= MAX_PASSWORD_FAILURES) {
    return rejectWith('seat_locked', failures.since + PASSWORD_LOCK_MS - now)
  }
  if (isRightPassword(password, member.password)) {
    if (stored) db.clearPasswordFailures(member.id, address)
    return null
  }
  const count = (failures?.count ?? 0) + 1
  const isLocking = count >= MAX_PASSWORD_FAILURES
  db.setPasswordFailures(member.id, address, { count, since: failures && !isLocking ? failures.since : now })
  return isLocking ? rejectWith('seat_locked', PASSWORD_LOCK_MS) : rejectWith('wrong_password')
}

function getCapacity(kind: MemberKind): number {
  return kind === 'player' ? MAX_ROOM_PLAYERS : MAX_ROOM_SPECTATORS
}
