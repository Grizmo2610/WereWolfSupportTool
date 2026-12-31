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
import { createId, createSecret } from './secrets.ts'

const MAX_STORED_LINES = 5000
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
  CREATE TABLE replies (
    game_id TEXT NOT NULL,
    member_id TEXT NOT NULL,
    command_id TEXT NOT NULL,
    reply TEXT NOT NULL,
    at INTEGER NOT NULL,
    PRIMARY KEY (game_id, member_id, command_id)
  );
  CREATE TABLE password_failures (
    member_id TEXT NOT NULL,
    address TEXT NOT NULL,
    count INTEGER NOT NULL,
    since INTEGER NOT NULL,
    PRIMARY KEY (member_id, address)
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

type LineRow = { position: number; id: string; channel: ChannelId; at: number; body: string }
type FailureRow = { count: number; since: number }

export class RoomDatabase {
  private readonly sql: SqlStorage

  constructor(sql: SqlStorage) {
    this.sql = sql
  }

  exists(): boolean {
    return this.sql.exec("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'room'").toArray().length > 0
  }

  create(code: string, now: number) {
    this.sql.exec(SCHEMA)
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

  addMember(member: MemberRow) {
    this.sql.exec(
      `INSERT INTO members (id, kind, name, name_key, avatar, seat, label, password, key_hash, reset_until, joined_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      member.id, member.kind, member.name, member.name_key, member.avatar, member.seat, member.label,
      member.password, member.key_hash, member.reset_until, member.joined_at,
    )
  }

  setProfile(memberId: MemberId, name: string, nameKey: string, avatar: number) {
    this.sql.exec('UPDATE members SET name = ?, name_key = ?, avatar = ? WHERE id = ?', name, nameKey, avatar, memberId)
  }

  setSeatKey(memberId: MemberId, keyHash: string) {
    this.sql.exec('UPDATE members SET key_hash = ? WHERE id = ?', keyHash, memberId)
  }

  setPassword(memberId: MemberId, password: string) {
    this.sql.exec('UPDATE members SET password = ?, reset_until = NULL WHERE id = ?', password, memberId)
    this.sql.exec('DELETE FROM password_failures WHERE member_id = ?', memberId)
  }

  allowPasswordReset(memberId: MemberId, until: number) {
    this.sql.exec('UPDATE members SET reset_until = ? WHERE id = ?', until, memberId)
  }

  setSeats(order: readonly MemberId[]) {
    order.forEach((id, seat) => this.sql.exec('UPDATE members SET seat = ? WHERE id = ? AND seat IS NOT ?', seat, id, seat))
  }

  removeMember(memberId: MemberId) {
    this.sql.exec('DELETE FROM members WHERE id = ?', memberId)
    this.sql.exec('DELETE FROM password_failures WHERE member_id = ?', memberId)
  }

  addLine(channel: ChannelId, body: LineBody, at: number): StoredLine {
    const id = createId()
    const { position } = this.sql
      .exec<{ position: number }>(
        'INSERT INTO lines (id, channel, at, body) VALUES (?, ?, ?, ?) RETURNING position',
        id, channel, at, JSON.stringify(body),
      )
      .one()
    this.sql.exec('DELETE FROM lines WHERE position <= ?', position - MAX_STORED_LINES)
    return { position, line: { id, channel, at, ...body } }
  }

  getLines(): StoredLine[] {
    return this.sql
      .exec<LineRow>('SELECT * FROM lines ORDER BY position')
      .toArray()
      .map(({ position, id, channel, at, body }) => ({
        position,
        line: { id, channel, at, ...(JSON.parse(body) as LineBody) },
      }))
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

  getPasswordFailures(memberId: MemberId, address: string): FailureRow | null {
    const rows = this.sql.exec<FailureRow>(
      'SELECT count, since FROM password_failures WHERE member_id = ? AND address = ?', memberId, address,
    )
    return rows.toArray()[0] ?? null
  }

  setPasswordFailures(memberId: MemberId, address: string, { count, since }: FailureRow) {
    this.sql.exec(
      'INSERT OR REPLACE INTO password_failures (member_id, address, count, since) VALUES (?, ?, ?, ?)',
      memberId, address, count, since,
    )
  }

  clearPasswordFailures(memberId: MemberId, address: string) {
    this.sql.exec('DELETE FROM password_failures WHERE member_id = ? AND address = ?', memberId, address)
  }
}
