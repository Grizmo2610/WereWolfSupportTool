import { DurableObject } from 'cloudflare:workers'

import { getNextDue } from '../src/core/online/index.ts'
import { parseClientMessage } from '../src/online/parseMessage.ts'
import {
  CLOSE_CODES,
  PROTOCOL_VERSION,
  SEAT_LIFETIME_MS,
  type ClientCommand,
  type CommandReply,
  type Hello,
  type HistoryRequest,
  type LineCursor,
  type MemberId,
} from '../src/online/protocol.ts'
import { Connections } from './connections.ts'
import { claimSeat, joinRoom } from './doorCommands.ts'
import type { Env } from './env.ts'
import { GameSaveError, holdFailedTransition, runGameInput } from './gameHook.ts'
import { ADDRESS_HEADER, SEAT_ONLY_HEADER } from './headers.ts'
import { checkHostPresence, getHandoverTime } from './host.ts'
import { rejectWith, type Outcome, type RoomContext } from './outcome.ts'
import { RoomDatabase, type StoredLine } from './roomDatabase.ts'
import { runSeatCommand } from './seatCommands.ts'
import { hashAddress, hashSeatKey } from './secrets.ts'
import { SlidingWindow } from './slidingWindow.ts'
import { buildEntrance, buildView, getMissedLines, pickReadableLines } from './views.ts'

const SECOND_MS = 1000
const MINUTE_MS = 60 * SECOND_MS

const MAX_GUESTS = 60
const MAX_PENDING_GREETINGS = 20
const MAX_BAD_MESSAGES = 10
// a hidden browser tab may run its timers only once a minute
const SILENCE_MS = 150 * SECOND_MS
const MAX_STORED_LINES = 50_000
const LAST_ACTION_PRECISION_MS = 10 * MINUTE_MS

const createChatWindow = () => new SlidingWindow(5, 10 * SECOND_MS)
const createMessageWindow = () => new SlidingWindow(40, 10 * SECOND_MS)

export interface RoomLimits {
  handoverMs: number
  lifetimeMs: number
  silenceMs: number
  maxLines: number
}

export class RoomObject extends DurableObject<Env> {
  private readonly db: RoomDatabase
  private readonly connections: Connections
  private readonly chatWindows = new Map<MemberId, SlidingWindow>()
  private readonly messageWindows = new WeakMap<WebSocket, SlidingWindow>()
  private alarmAt: number | null = null

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    this.db = new RoomDatabase(ctx.storage.sql, this.getLimits().maxLines)
    this.connections = new Connections(ctx)
    void ctx.blockConcurrencyWhile(async () => {
      this.alarmAt = await ctx.storage.getAlarm()
      if (this.db.exists()) ctx.storage.transactionSync(() => {
        this.db.migrate()
        this.db.deleteOldReplies(Date.now())
      })
    })
  }

  protected getLimits(): RoomLimits {
    return {
      handoverMs: 2 * MINUTE_MS,
      lifetimeMs: SEAT_LIFETIME_MS,
      silenceMs: SILENCE_MS,
      maxLines: MAX_STORED_LINES,
    }
  }

  protected getVisitorLabel(_request: Request): string | null {
    return null
  }

  protected beforeGameSave() {}

  protected afterFailedGameSave() {}

  create(code: string): boolean {
    if (this.db.exists()) return false
    this.ctx.storage.transactionSync(() => this.db.create(code, Date.now()))
    this.scheduleAlarm()
    return true
  }

  override async fetch(request: Request): Promise<Response> {
    const isSeatOnly = request.headers.has(SEAT_ONLY_HEADER)
    const exists = this.db.exists()
    if (!exists && !isSeatOnly) return new Response(null, { status: 404 })
    const { 0: client, 1: server } = new WebSocketPair()
    if (this.connections.countPendingGreetings() >= MAX_PENDING_GREETINGS) {
      server.accept()
      const reason = isSeatOnly ? 'too_many_attempts' : 'room_busy'
      server.close(CLOSE_CODES[reason], reason)
      return new Response(null, { status: 101, webSocket: client })
    }
    const address = exists ? hashAddress(request.headers.get(ADDRESS_HEADER) ?? '', this.db.getRoom().secret) : ''
    this.connections.accept(server, { address, label: this.getVisitorLabel(request), isSeatOnly })
    if (exists) this.scheduleAlarm()
    else void this.ctx.storage.setAlarm(Date.now() + 30_000)
    return new Response(null, { status: 101, webSocket: client })
  }

  override webSocketMessage(socket: WebSocket, data: string | ArrayBuffer) {
    const receivedAt = Date.now()
    if (!this.db.exists()) return this.connections.close(socket, this.connections.get(socket).isSeatOnly ? 'too_many_attempts' : 'room_not_found')
    const retryAfterMs = this.takeMessageSlot(socket)
    const parsed = typeof data === 'string' ? parseClientMessage(data) : { message: null, id: null }
    if (!parsed.message) return this.refuseBadMessage(socket, parsed.id)
    if (parsed.message.type === 'hello') return this.greet(socket, parsed.message)
    if (!this.connections.get(socket).isGreeted) return this.connections.close(socket, 'bad_message')
    if (parsed.message.type === 'history') {
      if (retryAfterMs === 0) this.sendHistory(socket, parsed.message)
      else this.connections.send(socket, { type: 'history', id: parsed.message.id, gameId: parsed.message.gameId, lines: [], retryAfterMs })
      return
    }
    if (retryAfterMs > 0) return this.connections.send(socket, { type: 'reject', id: parsed.message.id, code: 'too_fast', retryAfterMs })
    this.runCommand(socket, parsed.message, receivedAt)
  }

  override webSocketClose(socket: WebSocket) {
    this.handleLostSocket(socket)
  }

  override webSocketError(socket: WebSocket) {
    this.handleLostSocket(socket)
  }

  override async alarm() {
    this.alarmAt = null
    if (!this.db.exists()) {
      this.connections.list().forEach((socket) => this.connections.close(socket, 'too_many_attempts'))
      return
    }
    const now = Date.now()
    if (now >= this.getExpiry()) return this.expire()
    const onlineBefore = this.connections.getOnline().size
    this.connections.closeSilent(now, this.getLimits().silenceMs)
    this.settlePresence(this.connections.getOnline().size !== onlineBefore)
  }

  private takeMessageSlot(socket: WebSocket): number {
    const messageWindow = this.messageWindows.get(socket) ?? createMessageWindow()
    this.messageWindows.set(socket, messageWindow)
    return messageWindow.take(Date.now())
  }

  private refuseBadMessage(socket: WebSocket, id: string | null) {
    const connection = this.connections.get(socket)
    const badMessages = connection.badMessages + 1
    this.connections.update(socket, { ...connection, badMessages })
    this.connections.send(socket, { type: 'reject', id, code: 'invalid' })
    if (badMessages >= MAX_BAD_MESSAGES) {
      this.connections.close(socket, 'bad_message')
      this.settlePresence(connection.memberId !== null)
    }
  }

  private greet(socket: WebSocket, hello: Hello) {
    const connection = this.connections.get(socket)
    if (connection.isGreeted) return this.refuseBadMessage(socket, null)
    if (hello.protocol !== PROTOCOL_VERSION) return this.connections.close(socket, 'outdated')

    const { room, members } = this.getContext()
    const keyHash = hello.seatKey && hashSeatKey(hello.seatKey)
    const member = members.find((candidate) => candidate.key_hash === keyHash)
    if (!member && connection.isSeatOnly) return this.connections.close(socket, 'too_many_attempts')
    if (!member) this.connections.makeRoomForGuest(MAX_GUESTS)
    this.connections.update(socket, { ...connection, isGreeted: true })
    if (!member) return this.connections.sendEntrance(socket, buildEntrance(room, members))

    this.recordAction()
    this.takeSeat(socket, member.id)
    this.welcome(socket, member.id, hello.cursor ?? {})
    this.settlePresence(true)
  }

  private runCommand(socket: WebSocket, command: ClientCommand, receivedAt: number) {
    const { memberId } = this.connections.get(socket)
    const isDoorCommand = command.type === 'join' || command.type === 'claim_seat'
    if (!memberId && !isDoorCommand) {
      return this.connections.send(socket, { type: 'reject', id: command.id, code: 'not_member' })
    }
    try {
      const { reply, outcome } = this.ctx.storage.transactionSync(() => this.executeOnce(socket, command, memberId, receivedAt))
      this.applyOutcome(socket, reply, outcome)
    } catch (error) {
      if (!(error instanceof GameSaveError) || !memberId) throw error
      this.afterFailedGameSave()
      const key = { gameId: command.gameId, memberId, commandId: command.id }
      const reply = { type: 'ack', id: command.id, value: error.value } as const
      const outcome = this.ctx.storage.transactionSync(() => holdFailedTransition(this.getContext(), error, { key, reply }))
      if (outcome.reject) this.connections.send(socket, { type: 'reject', id: command.id, code: outcome.reject })
      if (outcome.changesView) this.broadcastViews()
      this.sendSettledReceipt(outcome.settled)
      this.scheduleAlarm()
    }
  }

  // the effect and its answer are saved together, so a command sent again never runs twice
  private executeOnce(
    socket: WebSocket,
    command: ClientCommand,
    memberId: MemberId | null,
    receivedAt: number,
  ): { reply: CommandReply | null; outcome: Outcome | null } {
    const context = this.getContext(receivedAt)
    const seatOwner = memberId ?? this.findSeatOfKey(context, command)
    if (seatOwner) {
      const key = { gameId: command.gameId, memberId: seatOwner, commandId: command.id }
      const saved = this.db.getReply(key)
      if (saved) return { reply: saved, outcome: memberId ? null : { seated: seatOwner, lines: [], changesView: false } }
      if (context.game?.saveRetry) {
        const held = this.db.getDeferredReceipt()?.key
        if (held?.memberId === seatOwner && held.commandId === command.id && held.gameId === command.gameId) {
          return { reply: null, outcome: null }
        }
      }
    }

    const outcome = this.execute(socket, context, command, memberId)
    const reply: CommandReply = outcome.reject
      ? { type: 'reject', id: command.id, code: outcome.reject, retryAfterMs: outcome.retryAfterMs }
      : { type: 'ack', id: command.id, value: outcome.value }
    const answeredSeat = memberId ?? outcome.seated
    if (answeredSeat && outcome.reject !== 'too_fast') {
      this.db.saveReply({ gameId: command.gameId, memberId: answeredSeat, commandId: command.id }, reply, context.now)
    }
    if (!outcome.reject) this.recordAction()
    return { reply, outcome }
  }

  private execute(socket: WebSocket, context: RoomContext, command: ClientCommand, memberId: MemberId | null): Outcome {
    if (command.type === 'join' || command.type === 'claim_seat') {
      if (memberId) return rejectWith('already_seated')
      const visitor = this.connections.get(socket)
      return command.type === 'join' ? joinRoom(context, command, visitor) : claimSeat(context, command, visitor)
    }
    const member = context.members.find((candidate) => candidate.id === memberId)
    if (!member) return rejectWith('not_member')
    if (command.type === 'chat') {
      const chatWindow = this.chatWindows.get(member.id) ?? createChatWindow()
      this.chatWindows.set(member.id, chatWindow)
      const retryAfterMs = chatWindow.take(context.now)
      if (retryAfterMs > 0) return rejectWith('too_fast', retryAfterMs)
    }
    return runSeatCommand(context, member, command)
  }

  private findSeatOfKey({ members }: RoomContext, command: ClientCommand): MemberId | null {
    if (command.type !== 'join' && command.type !== 'claim_seat') return null
    const keyHash = hashSeatKey(command.seatKey)
    return members.find((member) => member.key_hash === keyHash)?.id ?? null
  }

  private applyOutcome(socket: WebSocket, reply: CommandReply | null, outcome: Outcome | null) {
    if (outcome?.seated) {
      this.takeSeat(socket, outcome.seated)
      this.welcome(socket, outcome.seated, {}, reply?.id ?? undefined)
    }
    // the room is up to date on this device before the answer arrives
    if (outcome) this.broadcastLines(outcome.lines, outcome.seated ? socket : null)
    if (outcome?.changesView) this.broadcastViews(outcome.seated ? socket : null)
    if (reply) this.connections.send(socket, reply)
    this.sendSettledReceipt(outcome?.settled)
    if (outcome?.removed) {
      const { memberId, reason } = outcome.removed
      this.connections.listOf(memberId).forEach((lost) => this.connections.close(lost, reason))
      this.chatWindows.delete(memberId)
    }
    if (outcome?.seated || outcome?.removed) this.settlePresence(true)
    else this.scheduleAlarm()
  }

  private sendSettledReceipt(settled: Outcome['settled']) {
    if (settled) this.connections.listOf(settled.memberId).forEach((socket) => this.connections.send(socket, settled.reply))
  }

  private takeSeat(socket: WebSocket, memberId: MemberId) {
    for (const other of this.connections.listOf(memberId)) {
      if (other === socket) continue
      this.connections.send(other, { type: 'replaced' })
      this.connections.close(other, 'replaced')
    }
    this.connections.update(socket, { ...this.connections.get(socket), memberId })
  }

  private welcome(socket: WebSocket, memberId: MemberId, cursor: LineCursor, requestId?: string) {
    const { room, members, now, game } = this.getContext()
    const viewer = members.find((member) => member.id === memberId)
    if (!viewer) return
    const page = getMissedLines(this.db, game, viewer, cursor, members)
    const view = buildView(room, members, viewer, now, game)
    this.connections.send(socket, {
      type: 'welcome',
      requestId,
      version: this.connections.nextViewVersion(socket, view, true),
      serverTime: now,
      view,
      online: [...this.connections.getOnline()],
      ...page,
    })
  }

  private sendHistory(socket: WebSocket, { id, gameId, cursor, after }: HistoryRequest) {
    const { memberId } = this.connections.get(socket)
    if (!memberId) return
    const { room, game, members } = this.getContext()
    const viewer = members.find(({ id }) => id === memberId)
    if (gameId !== room.game_id || !viewer) return
    const page = getMissedLines(this.db, game, viewer, cursor ?? {}, members, after)
    this.connections.send(socket, { type: 'history', id, gameId, ...page })
  }

  private broadcastLines(lines: readonly StoredLine[], except: WebSocket | null = null) {
    if (lines.length === 0) return
    const { game, members } = this.getContext()
    for (const socket of this.connections.list()) {
      const viewer = members.find((member) => member.id === this.connections.get(socket).memberId)
      if (!viewer || socket === except) continue
      const readable = pickReadableLines(game, viewer, lines, members)
      if (readable.length > 0) this.connections.send(socket, { type: 'lines', lines: readable })
    }
  }

  private broadcastViews(except: WebSocket | null = null) {
    const { room, members, now, game } = this.getContext()
    for (const socket of this.connections.list()) {
      const { memberId, isGreeted } = this.connections.get(socket)
      if (!isGreeted || socket === except) continue
      const viewer = members.find((member) => member.id === memberId)
      if (viewer) {
        const view = buildView(room, members, viewer, now, game)
        const version = this.connections.nextViewVersion(socket, view)
        if (version !== null) this.connections.send(socket, { type: 'view', version, serverTime: now, view })
      } else if (!memberId) {
        this.connections.sendEntrance(socket, buildEntrance(room, members))
      }
    }
  }

  private handleLostSocket(socket: WebSocket) {
    const { memberId } = this.connections.get(socket)
    this.connections.forget(socket)
    try {
      socket.close()
    } catch {
      // already closed by the runtime
    }
    if (this.db.exists()) this.settlePresence(memberId !== null)
  }

  private settlePresence(hasChanged: boolean) {
    let result: Outcome
    try {
      result = this.ctx.storage.transactionSync(() => this.updatePresence(hasChanged))
    } catch (error) {
      if (!(error instanceof GameSaveError)) throw error
      this.afterFailedGameSave()
      result = this.ctx.storage.transactionSync(() => holdFailedTransition(this.getContext(), error))
    }
    if (hasChanged) this.broadcastPresence()
    this.broadcastLines(result.lines)
    if (result.changesView) this.broadcastViews()
    this.sendSettledReceipt(result.settled)
    this.scheduleAlarm()
  }

  private updatePresence(hasChanged: boolean): Outcome {
    const context = this.getContext()
    const hostLines = checkHostPresence(context, this.getLimits().handoverMs)
    const game = context.game && runGameInput(context, hasChanged
      ? { type: 'presence', onlineIds: [...context.online] }
      : { type: 'tick' })
    return {
      lines: [...hostLines, ...(game ? game.lines : [])],
      changesView: context.room.host_id !== this.db.getRoom().host_id || game?.changesView === true,
      settled: game?.settled,
    }
  }

  private broadcastPresence() {
    const online = [...this.connections.getOnline()]
    for (const socket of this.connections.list()) {
      if (this.connections.get(socket).memberId) this.connections.send(socket, { type: 'presence', online })
    }
  }

  private getContext(now = Date.now()): RoomContext {
    const room = this.db.getRoom()
    return {
      db: this.db,
      room,
      game: room.game_id ? this.db.getGame() : null,
      members: this.db.getMembers(),
      online: this.connections.getOnline(),
      now,
      beforeGameSave: () => this.beforeGameSave(),
    }
  }

  // rounding saves a database write on most commands; the expiry adds the same margin back
  private recordAction() {
    const now = Date.now()
    if (now - this.db.getRoom().last_action_at >= LAST_ACTION_PRECISION_MS) this.db.setLastActionAt(now)
  }

  private getExpiry(): number {
    return this.db.getRoom().last_action_at + this.getLimits().lifetimeMs + LAST_ACTION_PRECISION_MS
  }

  private scheduleAlarm() {
    const now = Date.now()
    const context = this.getContext()
    const dueTimes = [
      this.getExpiry(),
      getHandoverTime(context, this.getLimits().handoverMs),
      context.game ? getNextDue(context.game) : null,
      this.connections.getNextSilenceDeadline(this.getLimits().silenceMs),
    ].filter((time) => time !== null)
    const nearest = Math.min(...dueTimes)
    // an earlier alarm does no harm: it finds nothing due and schedules the next one
    if (this.alarmAt !== null && this.alarmAt > now && this.alarmAt <= nearest) return
    this.alarmAt = nearest
    void this.ctx.storage.setAlarm(nearest)
  }

  private async expire() {
    this.connections.list().forEach((socket) => this.connections.close(socket, 'room_not_found'))
    await this.ctx.storage.deleteAlarm()
    await this.ctx.storage.deleteAll()
  }
}
