import { toNameKey } from '../src/core/setup.ts'
import { MAX_ROOM_PLAYERS, MAX_ROOM_SPECTATORS, type CommandBody, type MemberKind } from '../src/online/protocol.ts'
import { logPublic, rejectWith, type Outcome, type RoomContext } from './outcome.ts'
import type { SecretKind, TryKey } from './roomDatabase.ts'
import { createId, hashPassword, hashSeatKey, isRightPassword } from './secrets.ts'

const MAX_FAILED_TRIES = 5
const MAX_RESET_FAILURES = 5
const TRY_WINDOW_MS = 10 * 60 * 1000
const LOCK_MS = 10 * 60 * 1000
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

  const member = {
    id: createId(),
    kind: command.as,
    name: command.name,
    name_key: nameKey,
    avatar: command.avatar,
    seat: command.as === 'player' ? sameKind : null,
    label: visitor.label,
    password: hashPassword(command.password),
    key_hash: hashSeatKey(command.seatKey),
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
  if (!member) return rejectWith(command.resetCode === undefined ? 'wrong_password' : 'wrong_reset_code')

  const { resetCode } = command
  const kind: SecretKind = resetCode === undefined ? 'password' : 'reset_code'
  if (kind === 'reset_code' && (member.reset_code === null || now >= (member.reset_until ?? 0))) return rejectWith('wrong_reset_code')
  const isRight = () => {
    if (resetCode === undefined) return isRightPassword(command.password, member.password)
    if (resetCode === member.reset_code) return true
    recordResetFailure(context, member.id)
    return false
  }
  const rejected = trySecret(context, { memberId: member.id, address: visitor.address, kind }, isRight)
  if (rejected) return rejected

  db.setSeatKey(member.id, hashSeatKey(command.seatKey))
  if (resetCode === undefined) return { seated: member.id, lines: [], changesView: false }
  db.setPassword(member.id, hashPassword(command.password))
  return {
    seated: member.id,
    lines: [logPublic(context, { code: 'password_reset_done', name: member.name })],
    changesView: true,
  }
}

function recordResetFailure({ db, now }: RoomContext, memberId: string) {
  const key = { memberId, address: '', kind: 'reset_code' } as const
  const failedAt = [...db.getFailedTries(key).failedAt, now]
  if (failedAt.length >= MAX_RESET_FAILURES) db.clearPasswordReset(memberId)
  else db.setFailedTries(key, { failedAt, lockedUntil: null })
}

function trySecret({ db, now }: RoomContext, key: TryKey, isRight: () => boolean): Outcome | null {
  const { failedAt, lockedUntil } = db.getFailedTries(key)
  if (lockedUntil !== null && now < lockedUntil) return rejectWith('seat_locked', lockedUntil - now)
  if (isRight()) {
    if (failedAt.length > 0 || lockedUntil !== null) db.clearFailedTries(key)
    return null
  }
  const recent = [...failedAt.filter((at) => at > now - TRY_WINDOW_MS), now]
  const isLocking = recent.length >= MAX_FAILED_TRIES
  db.setFailedTries(key, isLocking ? { failedAt: [], lockedUntil: now + LOCK_MS } : { failedAt: recent, lockedUntil: null })
  if (isLocking) return rejectWith('seat_locked', LOCK_MS)
  return rejectWith(key.kind === 'password' ? 'wrong_password' : 'wrong_reset_code')
}

function getCapacity(kind: MemberKind): number {
  return kind === 'player' ? MAX_ROOM_PLAYERS : MAX_ROOM_SPECTATORS
}
