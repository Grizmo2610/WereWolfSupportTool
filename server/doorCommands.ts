import { toNameKey } from '../src/core/setup.ts'
import { MAX_ROOM_PLAYERS, MAX_ROOM_SPECTATORS, type CommandBody, type MemberKind } from '../src/online/protocol.ts'
import { logPublic, rejectWith, type Outcome, type RoomContext } from './outcome.ts'
import type { TryKey } from './roomDatabase.ts'
import { createId, hashPassword, hashSeatKey, isRightPassword } from './secrets.ts'

const MAX_FAILED_TRIES = 5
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
  const { db, members } = context
  const nameKey = getNameKey(command.name)
  const member = members.find((candidate) => candidate.name_key === nameKey)
  if (!member) return rejectWith('wrong_password')

  const rejected = tryPassword(
    context, { memberId: member.id, address: visitor.address }, () => isRightPassword(command.password, member.password),
  )
  if (rejected) return rejected

  db.setSeatKey(member.id, hashSeatKey(command.seatKey))
  return { seated: member.id, lines: [], changesView: false }
}

function tryPassword({ db, now }: RoomContext, key: TryKey, isRight: () => boolean): Outcome | null {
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
  return rejectWith('wrong_password')
}

function getCapacity(kind: MemberKind): number {
  return kind === 'player' ? MAX_ROOM_PLAYERS : MAX_ROOM_SPECTATORS
}
