import {
  AVATAR_COUNT,
  CHAT_MAX_LENGTH,
  MAX_ROOM_PLAYERS,
  MESSAGE_MAX_LENGTH,
  NAME_MAX_LENGTH,
  NO_GAME_ID,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  SETTINGS_MAX_LENGTH,
  type ChannelId,
  type ClientMessage,
  type CommandBody,
  type HostCommand,
  type LineCursor,
  type RoomSettings,
} from './protocol.ts'

type Fields = Record<string, unknown>
type Parser<T> = (fields: Fields) => T | null

const ID_PATTERN = /^[\w-]{8,64}$/
const STEP_PATTERN = /^(?:[\w-]{8,64}|\d{1,9}\.\d{1,9})$/
const TASK_PATTERN = /^(?:bonus:)?[a-z_]{1,40}$/
const SEAT_KEY_PATTERN = /^[0-9a-f]{64}$/
const RESET_CODE_PATTERN = /^\d{6}$/
const CHANNEL_PATTERN = /^(public|pack|dead|private:[\w-]{1,64}|role:[a-z_]{1,40})$/
// control and direction characters could disguise a name or break a chat line
const HIDDEN_CHARACTERS = /[\p{Cc}\p{Cs}\p{Co}\p{Zl}\p{Zp}\u00ad\u034f\u061c\u115f\u1160\u180e\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\u3164\ufeff\uffa0]/u
const HAS_VISIBLE_CHARACTER = /[\p{L}\p{N}\p{P}\p{S}]/u
const MAX_CURSOR_CHANNELS = 70

const COMMAND_PARSERS: { [Type in CommandBody['type']]: Parser<Extract<CommandBody, { type: Type }>> } = {
  join: (fields) => {
    const { as, password, avatar, seatKey } = fields
    const name = cleanName(fields.name)
    if (as !== 'player' && as !== 'spectator') return null
    if (!name || !isPassword(password) || !isAvatar(avatar) || !matches(seatKey, SEAT_KEY_PATTERN)) return null
    return { type: 'join', as, name, password, avatar, seatKey }
  },
  claim_seat: ({ name: rawName, password, seatKey, resetCode }) => {
    const name = cleanName(rawName)
    if (!name || !isPassword(password) || !matches(seatKey, SEAT_KEY_PATTERN)) return null
    if (resetCode === undefined) return { type: 'claim_seat', name, password, seatKey }
    return matches(resetCode, RESET_CODE_PATTERN) ? { type: 'claim_seat', name, password, seatKey, resetCode } : null
  },
  set_profile: ({ name: rawName, avatar }) => {
    const name = cleanName(rawName)
    return name && isAvatar(avatar) ? { type: 'set_profile', name, avatar } : null
  },
  host: (fields) => {
    const command = isFields(fields.command) ? parseHostCommand(fields.command) : null
    return command && { type: 'host', command }
  },
  chat: ({ channel, text: rawText }) => {
    const text = cleanChatText(rawText)
    return text && typeof rawText === 'string' && matches(channel, CHANNEL_PATTERN) ? { type: 'chat', channel: channel as ChannelId, text: rawText.normalize('NFC') } : null
  },
  play: ({ action }) => {
    const parsed = isFields(action) ? parseAction(action) : null
    return parsed && { type: 'play', action: parsed }
  },
  leave: () => ({ type: 'leave' }),
}

const HOST_PARSERS: { [Name in HostCommand['name']]: Parser<HostCommand> } = {
  set_settings: ({ settings }) => (isSettings(settings) ? { name: 'set_settings', settings } : null),
  set_seat_order: ({ order }) => {
    const isOrder = Array.isArray(order) && order.length <= MAX_ROOM_PLAYERS && order.every((id) => matches(id, ID_PATTERN))
    return isOrder ? { name: 'set_seat_order', order } : null
  },
  transfer_host: ({ memberId }) => (matches(memberId, ID_PATTERN) ? { name: 'transfer_host', memberId } : null),
  allow_password_reset: ({ memberId }) =>
    matches(memberId, ID_PATTERN) ? { name: 'allow_password_reset', memberId } : null,
  remove_member: ({ memberId }) => (matches(memberId, ID_PATTERN) ? { name: 'remove_member', memberId } : null),
  start: () => ({ name: 'start' }),
  add_time: () => ({ name: 'add_time' }),
  open_vote: () => ({ name: 'open_vote' }),
  pause: () => ({ name: 'pause' }),
  resume: () => ({ name: 'resume' }),
  cancel: () => ({ name: 'cancel' }),
  retry_save: () => ({ name: 'retry_save' }),
  return_to_lobby: () => ({ name: 'return_to_lobby' }),
}

export type ParsedMessage = { message: ClientMessage } | { message: null; id: string | null }

export function parseClientMessage(data: string): ParsedMessage {
  const fields = data.length <= MESSAGE_MAX_LENGTH ? parseFields(data) : null
  if (!fields) return { message: null, id: null }
  if (fields.type === 'hello') return { message: parseHello(fields), id: null }
  if (fields.type === 'history') {
    const { id, gameId, after, cursor } = fields
    if (!matches(id, ID_PATTERN) || !isGameId(gameId) || (after !== undefined && !matches(after, ID_PATTERN)) || (cursor !== undefined && !isCursor(cursor))) {
      return { message: null, id: null }
    }
    return { message: { type: 'history', id, gameId, after, cursor } }
  }

  const id = matches(fields.id, ID_PATTERN) ? fields.id : null
  const body = parseCommandBody(fields)
  if (!id || !body) return { message: null, id }

  const { gameId, stepId } = fields
  if (!isGameId(gameId) || !matches(stepId, STEP_PATTERN)) return { message: null, id }
  return { message: { id, gameId, stepId, ...body } }
}

export function cleanName(value: unknown): string | null {
  const name = cleanText(value)
  return name && getLength(name) <= NAME_MAX_LENGTH ? name : null
}

export function cleanChatText(value: unknown): string | null {
  const text = cleanText(value)
  return text && getLength(text) <= CHAT_MAX_LENGTH ? text : null
}

export function isPassword(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const length = getLength(value)
  return length >= PASSWORD_MIN_LENGTH && length <= PASSWORD_MAX_LENGTH
}

function parseCommandBody(fields: Fields): CommandBody | null {
  const { type } = fields
  if (typeof type !== 'string' || !Object.hasOwn(COMMAND_PARSERS, type)) return null
  return COMMAND_PARSERS[type as CommandBody['type']](fields)
}

function parseHostCommand(fields: Fields): HostCommand | null {
  const { name } = fields
  if (typeof name !== 'string' || !Object.hasOwn(HOST_PARSERS, name)) return null
  return HOST_PARSERS[name as HostCommand['name']](fields)
}

type PlayAction = Extract<CommandBody, { type: 'play' }>['action']
type Submission = Extract<PlayAction, { type: 'submit' }>

function parseAction({ type, task, choice, locked, ballot, targetId, fromId }: Fields): PlayAction | null {
  switch (type) {
    case 'submit': {
      if (!matches(task, TASK_PATTERN) || typeof locked !== 'boolean') return null
      if (choice === null) return { type, task: task as Submission['task'], choice, locked }
      const parsed = isFields(choice) ? parseChoice(choice) : null
      return parsed && { type, task: task as Submission['task'], choice: parsed, locked }
    }
    case 'vote':
      if (!isFields(ballot)) return null
      if (ballot.kind === 'skip') return { type, ballot: { kind: 'skip' } }
      return ballot.kind === 'player' && matches(ballot.targetId, ID_PATTERN)
        ? { type, ballot: { kind: 'player', targetId: ballot.targetId } }
        : null
    case 'shoot':
      return matches(targetId, ID_PATTERN) ? { type, targetId } : null
    case 'pardon':
      return { type }
    case 'relic':
      return fromId === null || matches(fromId, ID_PATTERN) ? { type, fromId } : null
    default:
      return null
  }
}

function parseChoice({ targetIds, save, poison, extraBite, convert, side, burn, direction }: Fields): Submission['choice'] {
  if (!Array.isArray(targetIds) || targetIds.length > MAX_ROOM_PLAYERS || !targetIds.every((id) => matches(id, ID_PATTERN))) return null
  if ([save, poison, extraBite].some((id) => id !== undefined && !matches(id, ID_PATTERN))) return null
  if ((convert !== undefined && typeof convert !== 'boolean') || (burn !== undefined && typeof burn !== 'boolean')) return null
  if (side !== undefined && side !== 'wolf' && side !== 'village') return null
  if (direction !== undefined && direction !== 'left' && direction !== 'right') return null
  return {
    targetIds, convert, burn, side, direction,
    save: save as string | undefined, poison: poison as string | undefined, extraBite: extraBite as string | undefined,
  }
}

function parseHello({ protocol, seatKey, cursor }: Fields): ClientMessage | null {
  if (typeof protocol !== 'number') return null
  return {
    type: 'hello',
    protocol,
    ...(matches(seatKey, SEAT_KEY_PATTERN) && { seatKey }),
    ...(isCursor(cursor) && { cursor }),
  }
}

function parseFields(data: string): Fields | null {
  try {
    const value: unknown = JSON.parse(data)
    return isFields(value) ? value : null
  } catch {
    return null
  }
}

function cleanText(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const text = value.normalize('NFC').trim().replace(/\s+/g, ' ')
  return HIDDEN_CHARACTERS.test(text) || !HAS_VISIBLE_CHARACTER.test(text) ? null : text
}

function getLength(text: string): number {
  return [...text].length
}

function isGameId(value: unknown): value is string {
  return value === NO_GAME_ID || matches(value, ID_PATTERN)
}

function isCursor(value: unknown): value is LineCursor {
  if (!isFields(value)) return false
  const entries = Object.entries(value)
  return entries.length <= MAX_CURSOR_CHANNELS
    && entries.every(([channel, lineId]) => CHANNEL_PATTERN.test(channel) && matches(lineId, ID_PATTERN))
}

function isSettings(value: unknown): value is RoomSettings {
  return isFields(value) && JSON.stringify(value).length <= SETTINGS_MAX_LENGTH
}

function isAvatar(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 1 && (value as number) <= AVATAR_COUNT
}

function matches(value: unknown, pattern: RegExp): value is string {
  return typeof value === 'string' && pattern.test(value)
}

function isFields(value: unknown): value is Fields {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
