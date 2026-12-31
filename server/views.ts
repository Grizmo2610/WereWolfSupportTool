import type { ChannelId, ChannelLine, Entrance, LineCursor, RoomSettings, RoomView } from '../src/online/protocol.ts'
import { getHiddenAuthor, getView } from '../src/core/online/index.ts'
import type { OnlineGame } from '../src/core/online/types.ts'
import { canReadLine, getChannelAccess, listChannels, type ChannelAccess, type Viewer } from './channels.ts'
import { gameViewer } from './gameHook.ts'
import type { MemberRow, RoomDatabase, RoomRow, StoredLine } from './roomDatabase.ts'

export function buildView(room: RoomRow, members: readonly MemberRow[], viewer: MemberRow, now: number, game: OnlineGame | null): RoomView {
  return {
    code: room.code,
    gameId: room.game_id,
    stepId: room.step_id,
    phase: room.phase,
    hostId: room.host_id,
    youId: viewer.id,
    game: game ? getView(game, gameViewer(viewer)) : null,
    members: members.map(({ id, kind, name, avatar, seat, label, reset_until }) => ({
      id, kind, name, avatar, seat, label, canResetPassword: reset_until !== null && now < reset_until,
    })),
    settings: JSON.parse(room.settings) as RoomSettings,
  }
}

export function buildEntrance(room: RoomRow, members: readonly MemberRow[]): Entrance {
  const playerCount = members.filter((member) => member.kind === 'player').length
  return {
    code: room.code,
    gameId: room.game_id,
    stepId: room.step_id,
    phase: room.phase,
    hostName: members.find((member) => member.id === room.host_id)?.name ?? null,
    playerCount,
    spectatorCount: members.length - playerCount,
    takenNames: members.map((member) => member.name),
  }
}

export function pickReadableLines(game: OnlineGame | null, viewer: Viewer, lines: readonly StoredLine[], members: readonly MemberRow[]): ChannelLine[] {
  const getAccess = createAccessLookup(game, viewer)
  return lines
    .filter(({ position, line }) => canReadLine(getAccess(line.channel), position))
    .map(({ position, line }) => showHiddenAuthor(game, members, position, line))
}

const HISTORY_PAGE_SIZE = 200

export function getMissedLines(db: RoomDatabase, game: OnlineGame | null, viewer: Viewer, cursor: LineCursor, members: readonly MemberRow[], after?: string) {
  const ref = after === undefined ? undefined : db.findLineReference(after)
  const afterPosition = ref && canReadLine(getChannelAccess(game, viewer, ref.channel), ref.position) ? ref.position : -1
  const missed = new Map<number, ChannelLine>()
  for (const channel of listChannels(game, viewer)) {
    const access = getChannelAccess(game, viewer, channel)
    const lastPosition = getCursorPosition(db, channel, access, cursor[channel])
    for (const { from, to, grantedAt } of access.readable) {
      const start = grantedAt > lastPosition ? from : Math.max(from, lastPosition + 1)
      for (const { position, line } of db.getLines(channel, Math.max(start, afterPosition + 1), to, HISTORY_PAGE_SIZE + 1)) {
        missed.set(position, line)
      }
    }
  }
  const lines = [...missed].sort(([a], [b]) => a - b).slice(0, HISTORY_PAGE_SIZE)
    .map(([position, line]) => showHiddenAuthor(game, members, position, line))
  return { lines, ...(missed.size > HISTORY_PAGE_SIZE && { more: lines.at(-1)?.id }) }
}

function showHiddenAuthor(game: OnlineGame | null, members: readonly MemberRow[], position: number, line: ChannelLine): ChannelLine {
  if (line.kind !== 'chat' || line.author.memberId !== null || game?.phase !== 'end') return line
  const authorId = getHiddenAuthor(game, position)
  const author = members.find(({ id }) => id === authorId)
  if (author) return { ...line, author: { memberId: author.id, name: author.name, avatar: author.avatar } }
  const name = game.game.players.find(({ id }) => id === authorId)?.name
  return authorId && name ? { ...line, author: { memberId: authorId, name, avatar: null } } : line
}

function getCursorPosition(
  db: RoomDatabase,
  channel: ChannelId,
  access: ChannelAccess,
  lineId: string | undefined,
): number {
  const position = lineId === undefined ? null : db.findLinePosition(channel, lineId)
  return position !== null && canReadLine(access, position) ? position : -1
}

function createAccessLookup(game: OnlineGame | null, viewer: Viewer): (channel: ChannelId) => ChannelAccess {
  const known = new Map<ChannelId, ChannelAccess>()
  return (channel) => {
    const access = known.get(channel) ?? getChannelAccess(game, viewer, channel)
    known.set(channel, access)
    return access
  }
}
