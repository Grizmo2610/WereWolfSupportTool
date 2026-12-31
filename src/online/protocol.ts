import type { ClientView, GameHostCommand, LineBody as GameLineBody, OnlinePhase, PlayerAction } from '../core/online/types.ts'

export const PROTOCOL_VERSION = 2

export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const ROOM_CODE_LENGTH = 6
export const MAX_ROOM_PLAYERS = 24
export const MIN_ROOM_PLAYERS = 4
export const MAX_ROOM_SPECTATORS = 10
export const AVATAR_COUNT = 12

export const NAME_MAX_LENGTH = 20
export const PASSWORD_MIN_LENGTH = 4
export const PASSWORD_MAX_LENGTH = 32
export const CHAT_MAX_LENGTH = 200
export const SETTINGS_MAX_LENGTH = 8000
export const MESSAGE_MAX_LENGTH = 16_000

// a command without an answer is given up after this time, long before the server forgets its saved answer
export const COMMAND_LIFETIME_MS = 5 * 60 * 1000
export const SEAT_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000

export const PING = 'ping'
export const PONG = 'pong'

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }
export type RoomSettings = { [key: string]: JsonValue }

export type MemberId = string
export type MemberKind = 'player' | 'spectator'

export type RoomPhase = 'lobby' | OnlinePhase

export type ChannelId = 'public' | 'pack' | 'dead' | `private:${string}` | `role:${string}`

export const NO_GAME_ID = ''

export interface StepRef {
  // empty while no game runs
  gameId: string
  // new each time a phase opens
  stepId: string
}

export interface RoomMember {
  id: MemberId
  kind: MemberKind
  name: string
  avatar: number
  // place around the table, counted from 0 without gaps; null for spectators
  seat: number | null
  // set only for simulated players of the development server
  label: string | null
  canResetPassword: boolean
}

export interface RoomView extends StepRef {
  code: string
  phase: RoomPhase
  hostId: MemberId | null
  youId: MemberId
  members: RoomMember[]
  settings: RoomSettings
  game: ClientView | null
}

// what someone who has the code but no seat may know
export interface Entrance extends StepRef {
  code: string
  phase: RoomPhase
  hostName: string | null
  playerCount: number
  spectatorCount: number
  takenNames: string[]
}

export interface LineAuthor {
  // null when the author is hidden behind a label
  memberId: MemberId | null
  name: string
  avatar: number | null
}

export type RoomEvent =
  | { code: 'member_joined' | 'member_left' | 'member_removed'; name: string; kind: MemberKind }
  | { code: 'member_renamed'; name: string; newName: string }
  // lines before this one were deleted to save space
  | { code: 'history_trimmed' }
  | { code: 'host_changed' | 'password_reset_allowed' | 'password_reset_done'; name: string }

export type LineBody =
  | { kind: 'chat'; author: LineAuthor; text: string }
  | { kind: 'event'; event: RoomEvent }
  | { kind: 'game'; event: Exclude<GameLineBody, { kind: 'chat' }> }

export type ChannelLine = { id: string; channel: ChannelId; at: number } & LineBody

// last line received in each channel; a channel without an entry is sent from its start
export type LineCursor = Partial<Record<ChannelId, string>>

export type HostCommand =
  | { name: 'set_settings'; settings: RoomSettings }
  | { name: 'set_seat_order'; order: MemberId[] }
  | { name: 'transfer_host' | 'allow_password_reset' | 'remove_member'; memberId: MemberId }
  | { name: 'start' | 'return_to_lobby' | GameHostCommand }

export type CommandBody =
  | { type: 'join'; as: MemberKind; name: string; password: string; avatar: number; seatKey: string }
  | { type: 'claim_seat'; name: string; password: string; seatKey: string; resetCode?: string }
  | { type: 'set_profile'; name: string; avatar: number }
  | { type: 'host'; command: HostCommand }
  | { type: 'chat'; channel: ChannelId; text: string }
  | { type: 'play'; action: Exclude<PlayerAction, { type: 'chat' }> }
  | { type: 'leave' }

export type SeatCommandBody = Exclude<CommandBody, { type: 'join' | 'claim_seat' }>

export type ClientCommand = { id: string } & StepRef & CommandBody

export interface Hello {
  type: 'hello'
  protocol: number
  seatKey?: string
  cursor?: LineCursor
}

export interface HistoryRequest {
  type: 'history'
  id: string
  gameId: string
  after?: string
  cursor?: LineCursor
}

export type ClientMessage = Hello | HistoryRequest | ClientCommand

export type RejectCode =
  | 'invalid'
  | 'too_fast'
  | 'stale_game'
  | 'stale_step'
  | 'not_member'
  | 'not_host'
  | 'not_allowed'
  | 'not_available'
  | 'already_seated'
  | 'name_taken'
  | 'room_full'
  | 'spectators_full'
  | 'game_running'
  | 'wrong_password'
  | 'wrong_reset_code'
  | 'seat_locked'
  | 'seat_order_outdated'
  | 'unknown_member'
  | 'too_few_players'
  | 'too_late'
  | 'locked'

// private to the sender of the command
export interface CommandValue {
  // lets the owner of a seat set a new password; the host passes it on
  resetCode?: string
  answer?: Exclude<GameLineBody, { kind: 'chat' }>
}

export type CommandReply =
  | { type: 'ack'; id: string; value?: CommandValue }
  | { type: 'reject'; id: string | null; code: RejectCode; retryAfterMs?: number }

export type ServerMessage =
  | CommandReply
  | { type: 'entrance'; entrance: Entrance }
  // version counts the views of this connection only, so it says nothing about other people
  | { type: 'welcome'; requestId?: string; version: number; serverTime: number; view: RoomView; online: MemberId[]; lines: ChannelLine[]; more?: string }
  | { type: 'history'; id: string; gameId: string; lines: ChannelLine[]; more?: string; retryAfterMs?: number }
  | { type: 'view'; version: number; serverTime: number; view: RoomView }
  | { type: 'lines'; lines: ChannelLine[] }
  | { type: 'presence'; online: MemberId[] }
  | { type: 'replaced' }

export const CLOSE_CODES = {
  bad_message: 4400,
  room_not_found: 4404,
  silent: 4408,
  replaced: 4409,
  removed: 4410,
  left: 4411,
  outdated: 4426,
  too_many_attempts: 4429,
  room_busy: 4430,
} as const

export type CloseReason = keyof typeof CLOSE_CODES

export function getCloseReason(closeCode: number): CloseReason | null {
  const entry = Object.entries(CLOSE_CODES).find(([, code]) => code === closeCode)
  return entry ? (entry[0] as CloseReason) : null
}

export function normalizeRoomCode(text: string): string | null {
  const code = text.trim().toUpperCase()
  const isValid = code.length === ROOM_CODE_LENGTH && [...code].every((char) => ROOM_CODE_ALPHABET.includes(char))
  return isValid ? code : null
}
