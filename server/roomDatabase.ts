import {
  NO_GAME_ID,
  type ChannelId,
  type ChannelLine,
  type CommandReply,
  type LineBody,
  type MemberId,
  type MemberKind,
  type RoomPhase,
  type RoomSettings,
} from '../src/online/protocol.ts'
import type { OnlineGame } from '../src/core/online/types.ts'
import { createId, createSecret } from './secrets.ts'

// deleting many lines at once keeps the next deletion far away
const KEPT_SHARE_AFTER_TRIM = 0.9
const REPLY_LIFETIME_MS = 24 * 60 * 60 * 1000

const SCHEMA = `
  CREATE TABLE room (
    code TEXT NOT NULL,
    secret TEXT NOT NULL,
    phase TEXT NOT NULL,
    game_id TEXT NOT NULL,
    step_id TEXT NOT NULL,
    host_id TEXT,
    host_offline_since INTEGER,
    settings TEXT NOT NULL,
    last_action_at INTEGER NOT NULL
  );
  CREATE TABLE members (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    name TEXT NOT NULL,
    name_key TEXT NOT NULL UNIQUE,
    avatar INTEGER NOT NULL,
    seat INTEGER,
    label TEXT,
    password TEXT NOT NULL,
    key_hash TEXT NOT NULL,
    reset_code TEXT,
    reset_until INTEGER,
    joined_at INTEGER NOT NULL
  );
  CREATE TABLE lines (
    position INTEGER PRIMARY KEY AUTOINCREMENT,
    id TEXT NOT NULL,
    channel TEXT NOT NULL,
    at INTEGER NOT NULL,
    body TEXT NOT NULL
  );
  CREATE INDEX lines_by_channel ON lines (channel);
  CREATE INDEX lines_by_id ON lines (id);
  CREATE TABLE replies (
    game_id TEXT NOT NULL,
    member_id TEXT NOT NULL,
    command_id TEXT NOT NULL,
    reply TEXT NOT NULL,
    at INTEGER NOT NULL,
    PRIMARY KEY (game_id, member_id, command_id)
  );
`

const ADDED_TABLES = `
  CREATE TABLE IF NOT EXISTS failed_tries (
    member_id TEXT NOT NULL,
    address TEXT NOT NULL,
    secret_kind TEXT NOT NULL,
    failed_at TEXT NOT NULL,
    locked_until INTEGER,
    PRIMARY KEY (member_id, address, secret_kind)
  );
  CREATE TABLE IF NOT EXISTS online_game (
    singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
    state TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS transition_receipt (
    singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
    receipt TEXT NOT NULL
  );
`

export type RoomRow = {
  code: string
  secret: string
  phase: RoomPhase
  game_id: string
  step_id: string
  host_id: MemberId | null
  host_offline_since: number | null
  settings: string
  last_action_at: number
}

export type MemberRow = {
  id: MemberId
  kind: MemberKind
  name: string
  name_key: string
  avatar: number
  seat: number | null
  label: string | null
  password: string
  key_hash: string
  reset_code: string | null
  reset_until: number | null
  joined_at: number
}

export interface StoredLine {
  position: number
  line: ChannelLine
}

export interface ReplyKey {
  gameId: string
  memberId: MemberId
  commandId: string
}

export interface DeferredReceipt {
  key: ReplyKey
  reply: CommandReply
}

type LineRow = { position: number; id: string; channel: ChannelId; at: number; body: string }

// a forgotten password must not lock out the reset code, so the two are counted apart
export type SecretKind = 'password' | 'reset_code'

export interface FailedTries {
  failedAt: number[]
  lockedUntil: number | null
}

export interface TryKey {
  memberId: MemberId
  address: string
  kind: SecretKind
}

export class RoomDatabase {
  private readonly sql: SqlStorage
  private readonly maxLines: number

  constructor(sql: SqlStorage, maxLines: number) {
    this.sql = sql
    this.maxLines = maxLines
  }

  exists(): boolean {
    return this.sql.exec("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'room'").toArray().length > 0
  }

  migrate() {
    this.sql.exec(ADDED_TABLES)
    this.sql.exec('CREATE INDEX IF NOT EXISTS lines_by_channel ON lines (channel); CREATE INDEX IF NOT EXISTS lines_by_id ON lines (id)')
    const columns = this.sql.exec<{ name: string }>('PRAGMA table_info(members)').toArray().map(({ name }) => name)
    if (!columns.includes('reset_code')) {
      this.sql.exec('ALTER TABLE members ADD COLUMN reset_code TEXT')
      this.sql.exec('UPDATE members SET reset_until = NULL')
    }
  }

  getGame(): OnlineGame | null {
    const row = this.sql.exec<{ state: string }>('SELECT state FROM online_game WHERE singleton = 1').toArray()[0]
    return row ? JSON.parse(row.state) as OnlineGame : null
  }

  saveGame(game: OnlineGame) {
    this.sql.exec('INSERT OR REPLACE INTO online_game (singleton, state) VALUES (1, ?)', JSON.stringify(game))
    this.sql.exec('UPDATE room SET phase = ?, game_id = ?, step_id = ?', game.phase, game.gameId, game.stepId)
  }

  returnToLobby() {
    this.sql.exec('DELETE FROM online_game; DELETE FROM transition_receipt; DELETE FROM lines')
    this.sql.exec('UPDATE room SET phase = ?, game_id = ?, step_id = ?', 'lobby', NO_GAME_ID, createId())
  }

  getDeferredReceipt(): DeferredReceipt | undefined {
    const row = this.sql.exec<{ receipt: string }>('SELECT receipt FROM transition_receipt WHERE singleton = 1').toArray()[0]
    return row ? JSON.parse(row.receipt) as DeferredReceipt : undefined
  }

  deferReceipt(receipt: DeferredReceipt) {
    this.sql.exec('INSERT OR IGNORE INTO transition_receipt (singleton, receipt) VALUES (1, ?)', JSON.stringify(receipt))
  }

  settleReceipt(now: number): { memberId: MemberId; reply: CommandReply } | undefined {
    const receipt = this.getDeferredReceipt()
    if (!receipt) return undefined
    this.saveReply(receipt.key, receipt.reply, now)
    this.sql.exec('DELETE FROM transition_receipt')
    return { memberId: receipt.key.memberId, reply: receipt.reply }
  }

  nextLinePosition(): number {
    const row = this.sql.exec<{ seq: number }>("SELECT seq FROM sqlite_sequence WHERE name = 'lines'").toArray()[0]
    return (row?.seq ?? 0) + 1
  }

  create(code: string, now: number) {
    this.sql.exec(SCHEMA)
    this.sql.exec(ADDED_TABLES)
    this.sql.exec(
      'INSERT INTO room (code, secret, phase, game_id, step_id, settings, last_action_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      code, createSecret(), 'lobby', NO_GAME_ID, createId(), '{}', now,
    )
  }

  getRoom(): RoomRow {
    return this.sql.exec<RoomRow>('SELECT * FROM room').one()
  }

  setSettings(settings: RoomSettings) {
    this.sql.exec('UPDATE room SET settings = ?', JSON.stringify(settings))
  }

  setHost(hostId: MemberId | null) {
    this.sql.exec('UPDATE room SET host_id = ?, host_offline_since = NULL', hostId)
  }

  setHostOfflineSince(at: number | null) {
    this.sql.exec('UPDATE room SET host_offline_since = ?', at)
  }

  setLastActionAt(at: number) {
    this.sql.exec('UPDATE room SET last_action_at = ?', at)
  }

  // players in seat order, then spectators in the order they came
  getMembers(): MemberRow[] {
    return this.sql.exec<MemberRow>('SELECT * FROM members ORDER BY seat IS NULL, seat, joined_at, id').toArray()
  }

  addMember(member: Omit<MemberRow, 'reset_code' | 'reset_until'>) {
    this.sql.exec(
      `INSERT INTO members (id, kind, name, name_key, avatar, seat, label, password, key_hash, joined_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      member.id, member.kind, member.name, member.name_key, member.avatar, member.seat, member.label,
      member.password, member.key_hash, member.joined_at,
    )
  }

  setProfile(memberId: MemberId, name: string, nameKey: string, avatar: number) {
    this.sql.exec('UPDATE members SET name = ?, name_key = ?, avatar = ? WHERE id = ?', name, nameKey, avatar, memberId)
  }

  setSeatKey(memberId: MemberId, keyHash: string) {
    this.sql.exec('UPDATE members SET key_hash = ? WHERE id = ?', keyHash, memberId)
  }

  setPassword(memberId: MemberId, password: string) {
    this.sql.exec('UPDATE members SET password = ?, reset_code = NULL, reset_until = NULL WHERE id = ?', password, memberId)
    this.sql.exec('DELETE FROM failed_tries WHERE member_id = ?', memberId)
  }

  allowPasswordReset(memberId: MemberId, code: string, until: number) {
    this.sql.exec('UPDATE members SET reset_code = ?, reset_until = ? WHERE id = ?', code, until, memberId)
    this.sql.exec("DELETE FROM failed_tries WHERE member_id = ? AND secret_kind = 'reset_code'", memberId)
  }

  clearPasswordReset(memberId: MemberId) {
    this.sql.exec('UPDATE members SET reset_code = NULL, reset_until = NULL WHERE id = ?', memberId)
  }

  setSeats(order: readonly MemberId[]) {
    order.forEach((id, seat) => this.sql.exec('UPDATE members SET seat = ? WHERE id = ? AND seat IS NOT ?', seat, id, seat))
  }

  promoteSpectators(capacity: number) {
    const members = this.getMembers()
    const count = members.filter(({ kind }) => kind === 'player').length
    const spectators = members.filter(({ kind }) => kind === 'spectator').slice(0, capacity - count)
    spectators.forEach(({ id }, index) => this.sql.exec("UPDATE members SET kind = 'player', seat = ? WHERE id = ?", count + index, id))
  }

  removeMember(memberId: MemberId) {
    this.sql.exec('DELETE FROM members WHERE id = ?', memberId)
    this.sql.exec('DELETE FROM failed_tries WHERE member_id = ?', memberId)
  }

  addLine(channel: ChannelId, body: LineBody, at: number): StoredLine {
    const id = createId()
    const { position } = this.sql
      .exec<{ position: number }>(
        'INSERT INTO lines (id, channel, at, body) VALUES (?, ?, ?, ?) RETURNING position',
        id, channel, at, JSON.stringify(body),
      )
      .one()
    this.trimLines(position)
    return { position, line: { id, channel, at, ...body } }
  }

  getLines(channel: ChannelId, from: number, to: number, limit: number): StoredLine[] {
    return this.sql
      .exec<LineRow>(
        'SELECT * FROM lines WHERE channel = ? AND position BETWEEN ? AND ? ORDER BY position LIMIT ?', channel, from, to, limit,
      )
      .toArray()
      .map(({ position, id, at, body }) => ({
        position,
        line: { id, channel, at, ...(JSON.parse(body) as LineBody) },
      }))
  }

  findLinePosition(channel: ChannelId, id: string): number | null {
    const row = this.sql
      .exec<{ position: number }>('SELECT position FROM lines WHERE id = ? AND channel = ?', id, channel)
      .toArray()[0]
    return row?.position ?? null
  }

  findLineReference(id: string): Pick<LineRow, 'channel' | 'position'> | undefined {
    return this.sql.exec<Pick<LineRow, 'channel' | 'position'>>('SELECT channel, position FROM lines WHERE id = ?', id).toArray()[0]
  }

  getReply({ gameId, memberId, commandId }: ReplyKey): CommandReply | null {
    const row = this.sql
      .exec<{ reply: string }>(
        'SELECT reply FROM replies WHERE game_id = ? AND member_id = ? AND command_id = ?', gameId, memberId, commandId,
      )
      .toArray()[0]
    return row ? (JSON.parse(row.reply) as CommandReply) : null
  }

  saveReply({ gameId, memberId, commandId }: ReplyKey, reply: CommandReply, now: number) {
    this.sql.exec(
      'INSERT INTO replies (game_id, member_id, command_id, reply, at) VALUES (?, ?, ?, ?, ?)',
      gameId, memberId, commandId, JSON.stringify(reply), now,
    )
  }

  deleteOldReplies(now: number) {
    this.sql.exec('DELETE FROM replies WHERE at < ?', now - REPLY_LIFETIME_MS)
  }

  getFailedTries({ memberId, address, kind }: TryKey): FailedTries {
    const row = this.sql
      .exec<{ failed_at: string; locked_until: number | null }>(
        'SELECT failed_at, locked_until FROM failed_tries WHERE member_id = ? AND address = ? AND secret_kind = ?',
        memberId, address, kind,
      )
      .toArray()[0]
    return { failedAt: row ? (JSON.parse(row.failed_at) as number[]) : [], lockedUntil: row?.locked_until ?? null }
  }

  setFailedTries({ memberId, address, kind }: TryKey, { failedAt, lockedUntil }: FailedTries) {
    this.sql.exec(
      `INSERT OR REPLACE INTO failed_tries (member_id, address, secret_kind, failed_at, locked_until)
       VALUES (?, ?, ?, ?, ?)`,
      memberId, address, kind, JSON.stringify(failedAt), lockedUntil,
    )
  }

  clearFailedTries({ memberId, address, kind }: TryKey) {
    this.sql.exec(
      'DELETE FROM failed_tries WHERE member_id = ? AND address = ? AND secret_kind = ?', memberId, address, kind,
    )
  }

  // only a safety net against a flooded room; the last deleted line is replaced by a notice everyone can read
  private trimLines(newest: number) {
    const { oldest } = this.sql.exec<{ oldest: number }>('SELECT min(position) AS oldest FROM lines').one()
    if (newest - oldest < this.maxLines) return
    const lastTrimmed = newest - Math.ceil(this.maxLines * KEPT_SHARE_AFTER_TRIM)
    const notice: LineBody = { kind: 'event', event: { code: 'history_trimmed' } }
    this.sql.exec('DELETE FROM lines WHERE position < ?', lastTrimmed)
    this.sql.exec(
      "UPDATE lines SET id = ?, channel = 'public', body = ? WHERE position = ?",
      createId(), JSON.stringify(notice), lastTrimmed,
    )
  }
}
