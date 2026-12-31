import { DroppableSocket, type OpenSocket } from './droppableSocket.ts'
import { parseClientMessage } from './parseMessage.ts'
import {
  COMMAND_LIFETIME_MS,
  getCloseReason,
  PROTOCOL_VERSION,
  type ChannelLine,
  type ClientCommand,
  type CloseReason,
  type CommandBody,
  type CommandValue,
  type Entrance,
  type Hello,
  type HistoryRequest,
  type LineCursor,
  type MemberId,
  type RejectCode,
  type RoomView,
  type ServerMessage,
  type StepRef,
} from './protocol.ts'
import { createRandomHex } from './randomHex.ts'

const RETRY_DELAYS_MS = [300, 1000, 2000, 4000, 8000, 15_000]
const MAX_RETRIES = 12
const RETRYABLE_CLOSE_REASONS: ReadonlySet<CloseReason> = new Set<CloseReason>(['silent', 'room_busy'])

export type ConnectionStatus = 'connecting' | 'open' | 'reconnecting' | 'closed'
// `unreachable` is the only one that wake() can still undo
export type ClosedReason = Exclude<CloseReason, 'silent' | 'room_busy'> | 'disconnected' | 'unreachable'
// after `timeout` the command may still have reached the room; `busy` means another join or claim is unanswered
export type CommandError = RejectCode | ClosedReason | 'timeout' | 'busy'
export type CommandResult = { ok: true; value?: CommandValue } | { ok: false; error: CommandError; retryAfterMs?: number }

export interface RoomClientEvents {
  onStatus?: (status: ConnectionStatus) => void
  onEntrance?: (entrance: Entrance) => void
  onSeat?: (seatKey: string, view: RoomView) => void
  onSeatLost?: () => void
  onView?: (view: RoomView, serverOffsetMs: number) => void
  onLines?: (lines: ChannelLine[]) => void
  onPresence?: (online: MemberId[]) => void
  onActivity?: () => void
  onClosed?: (reason: ClosedReason) => void
}

export interface RoomClientOptions {
  socketUrl: string
  openSocket: OpenSocket
  seatKey?: string | null
  events: RoomClientEvents
}

interface PendingCommand {
  command: ClientCommand
  expiresAt: number
  timer: ReturnType<typeof setTimeout>
  resolve: (result: CommandResult) => void
}

export class RoomClient {
  private readonly options: RoomClientOptions
  private readonly pending = new Map<string, PendingCommand>()
  private readonly seenLineIds = new Set<string>()
  private cursor: LineCursor = {}
  private readonly lastLineAt = new Map<keyof LineCursor, number>()
  private socket: DroppableSocket | null = null
  private retryTimer: ReturnType<typeof setTimeout> | undefined
  private failedAttempts = 0
  private isGreeted = false
  private isClosed = false
  private seatKey: string | null
  private requestedSeat: { id: string; key: string } | null = null
  private helloSeatKey: string | null = null
  private helloCursor: LineCursor = {}
  private historyRequest: HistoryRequest | null = null
  private historyTimer: ReturnType<typeof setTimeout> | undefined
  private needFullHistory = false
  private gameView: RoomView['game'] = null
  private step: StepRef | null = null
  private viewVersion = 0

  constructor(options: RoomClientOptions) {
    this.options = options
    this.seatKey = options.seatKey ?? null
  }

  connect() {
    if (this.isClosed || this.socket) return
    clearTimeout(this.retryTimer)
    this.isGreeted = false
    this.options.events.onStatus?.(this.step ? 'reconnecting' : 'connecting')
    this.socket = new DroppableSocket(this.options.socketUrl, this.options.openSocket, {
      onOpen: () => this.sendHello(),
      onPong: () => {
        if (this.seatKey) this.options.events.onActivity?.()
      },
      onMessage: (data) => this.receive(JSON.parse(data) as ServerMessage),
      onDrop: (closeCode) => this.handleDrop(closeCode),
    })
  }

  // the page became visible, the network came back or the user asks for it
  wake() {
    if (this.socket) return this.socket.probe()
    this.failedAttempts = 0
    this.connect()
  }

  // loses the connection on purpose and stays away until wake() or the end of the pause
  drop(pauseMs: number) {
    this.needFullHistory ||= this.historyRequest !== null
    this.cancelHistory()
    this.socket?.abandon()
    this.socket = null
    clearTimeout(this.retryTimer)
    this.options.events.onStatus?.('reconnecting')
    this.retryTimer = setTimeout(() => this.connect(), pauseMs)
  }

  send(body: CommandBody): Promise<CommandResult> {
    if (this.isClosed || !this.step) return Promise.resolve({ ok: false, error: 'disconnected' })
    const command: ClientCommand = { id: createRandomHex(16), ...this.step, ...body }
    const data = JSON.stringify(command)
    if (!parseClientMessage(data).message) return Promise.resolve({ ok: false, error: 'invalid' })
    if (isSeatRequest(command)) {
      if (this.requestedSeat !== null) {
        return Promise.resolve({ ok: false, error: 'busy' })
      }
      this.requestedSeat = { id: command.id, key: command.seatKey }
    }
    return new Promise((resolve) => {
      const timer = setTimeout(() => this.answer(command.id, { ok: false, error: 'timeout' }), COMMAND_LIFETIME_MS)
      this.pending.set(command.id, { command, expiresAt: Date.now() + COMMAND_LIFETIME_MS, timer, resolve })
      if (this.isGreeted) this.socket?.send(data)
    })
  }

  close() {
    this.finish('disconnected')
  }

  private sendHello() {
    const seatKey = this.seatKey ?? this.requestedSeat?.key ?? null
    this.helloSeatKey = seatKey
    this.helloCursor = this.needFullHistory ? {} : { ...this.cursor }
    const hello: Hello = { type: 'hello', protocol: PROTOCOL_VERSION, cursor: this.helloCursor, ...(seatKey && { seatKey }) }
    this.socket?.send(JSON.stringify(hello))
  }

  private receive(message: ServerMessage) {
    const { events } = this.options
    switch (message.type) {
      case 'entrance':
        return this.receiveEntrance(message.entrance)
      case 'welcome':
        return this.receiveWelcome(message)
      case 'view':
        return this.receiveView(message.version, message.view, message.serverTime)
      case 'lines':
        return this.receiveLines(message.lines)
      case 'history':
        return this.receiveHistory(message)
      case 'presence':
        return events.onPresence?.(message.online)
      case 'ack':
        return this.answer(message.id, { ok: true, value: message.value })
      case 'reject':
        if (!message.id) return
        return this.answer(message.id, { ok: false, error: message.code, retryAfterMs: message.retryAfterMs })
      case 'replaced':
        return this.finish('replaced')
    }
  }

  private receiveWelcome({ requestId, version, serverTime, view, online, lines, more }: Extract<ServerMessage, { type: 'welcome' }>) {
    const seatKey = requestId === undefined ? this.helloSeatKey
      : requestId === this.requestedSeat?.id ? this.requestedSeat.key : null
    if (!seatKey) return this.drop(0)
    this.viewVersion = 0
    this.seatKey = seatKey
    this.requestedSeat = null
    this.options.events.onSeat?.(seatKey, view)
    const needsHistory = this.receiveView(version, view, serverTime, false)
    this.options.events.onPresence?.(online)
    this.receiveLines(lines, true)
    this.finishGreeting()
    if (needsHistory) this.requestHistory({})
    else if (more) this.requestHistory(requestId === undefined ? this.helloCursor : {}, more)
    else this.needFullHistory = false
  }

  private receiveEntrance(entrance: Entrance) {
    this.step = { gameId: entrance.gameId, stepId: entrance.stepId }
    if (this.seatKey) {
      this.seatKey = null
      this.options.events.onSeatLost?.()
    }
    if (this.requestedSeat && !this.pending.has(this.requestedSeat.id)) this.requestedSeat = null
    // the seat claimed next may read other channels, so its lines are asked for from the start
    this.seenLineIds.clear()
    this.lastLineAt.clear()
    this.cursor = {}
    this.gameView = null
    this.options.events.onEntrance?.(entrance)
    if (!this.isGreeted) this.finishGreeting()
  }

  private receiveView(version: number, view: RoomView, serverTime: number, live = true): boolean {
    if (version <= this.viewVersion) return false
    const old = this.gameView
    const reset = old !== null && view.gameId !== old.gameId
    if (reset) {
      this.cancelHistory()
      this.seenLineIds.clear()
      this.lastLineAt.clear()
      this.cursor = {}
    }
    this.viewVersion = version
    this.step = { gameId: view.gameId, stepId: view.stepId }
    this.gameView = view.game
    this.options.events.onView?.(view, Number.isFinite(serverTime) ? serverTime - Date.now() : 0)
    const fullHistory = !!old && !!view.game && view.game.phase === 'end' && old.phase !== 'end'
    const wasDead = old?.players.find(({ id }) => id === view.youId)?.dead === true
    const isDead = view.game?.players.find(({ id }) => id === view.youId)?.dead === true
    const gainedDeadHistory = view.game?.readable.includes('dead') === true &&
      (!old?.readable.includes('dead') || (isDead && !wasDead))
    const needsHistory = fullHistory || gainedDeadHistory
    if (live && needsHistory) {
      const cursor = fullHistory ? {} : { ...this.cursor, dead: undefined }
      this.requestHistory(cursor)
    }
    return needsHistory
  }

  private receiveLines(lines: ChannelLine[], historical = false) {
    const newLines = lines.filter((line) => !this.seenLineIds.has(line.id))
    const unmasked = historical && this.gameView?.phase === 'end' ? lines.filter((line) =>
      this.seenLineIds.has(line.id) && line.channel === 'dead' && line.kind === 'chat' && line.author.memberId !== null) : []
    for (const line of newLines) {
      this.seenLineIds.add(line.id)
      const lastAt = this.lastLineAt.get(line.channel) ?? -1
      if (line.at > lastAt || (line.at === lastAt && (!historical || this.cursor[line.channel] === undefined))) {
        this.lastLineAt.set(line.channel, line.at)
        this.cursor[line.channel] = line.id
      }
    }
    if (newLines.length > 0 || unmasked.length > 0) this.options.events.onLines?.([...newLines, ...unmasked])
  }

  private requestHistory(cursor: LineCursor, after?: string) {
    if (!this.step || !this.isGreeted) return
    this.cancelHistory()
    this.historyRequest = { type: 'history', id: createRandomHex(16), gameId: this.step.gameId, cursor: { ...cursor }, after }
    this.socket?.send(JSON.stringify(this.historyRequest))
  }

  private receiveHistory({ id, gameId, lines, more, retryAfterMs }: Extract<ServerMessage, { type: 'history' }>) {
    const request = this.historyRequest
    if (!request || request.id !== id || gameId !== this.step?.gameId) return
    this.receiveLines(lines, true)
    if (!more && retryAfterMs === undefined) {
      this.needFullHistory = false
      return this.cancelHistory()
    }
    this.historyTimer = setTimeout(() => {
      if (this.historyRequest === request) this.requestHistory(request.cursor ?? {}, more ?? request.after)
    }, Math.max(150, retryAfterMs ?? 0))
  }

  private cancelHistory() {
    clearTimeout(this.historyTimer)
    this.historyRequest = null
  }

  // the answers of commands sent before a lost connection may be lost too, so they are asked for again
  private finishGreeting() {
    const isFirstGreeting = !this.isGreeted
    this.isGreeted = true
    this.failedAttempts = 0
    if (!isFirstGreeting) return
    this.options.events.onStatus?.('open')
    for (const { command, expiresAt } of [...this.pending.values()]) {
      // timers stand still while a phone sleeps, so the clock decides
      if (Date.now() >= expiresAt) this.answer(command.id, { ok: false, error: 'timeout' })
      else this.socket?.send(JSON.stringify(command))
    }
  }

  private answer(id: string, result: CommandResult) {
    const pending = this.pending.get(id)
    // a seat that is already gone was left before its answer got lost
    const hasLeft = pending?.command.type === 'leave' && !result.ok && result.error === 'not_member'
    if (!pending) return
    clearTimeout(pending.timer)
    this.pending.delete(id)
    if (this.requestedSeat?.id === id && !result.ok) {
      if (result.error === 'timeout') this.drop(0)
      else this.requestedSeat = null
    }
    pending.resolve(hasLeft ? { ok: true } : result)
  }

  private handleDrop(closeCode: number) {
    this.needFullHistory ||= this.historyRequest !== null
    this.cancelHistory()
    this.socket = null
    this.isGreeted = false
    const reason = getCloseReason(closeCode)
    if (reason && !RETRYABLE_CLOSE_REASONS.has(reason)) return this.finish(reason as ClosedReason)
    if (this.failedAttempts >= MAX_RETRIES) {
      this.options.events.onStatus?.('closed')
      this.options.events.onClosed?.('unreachable')
      return
    }
    this.options.events.onStatus?.(this.step ? 'reconnecting' : 'connecting')
    const delay = RETRY_DELAYS_MS[Math.min(this.failedAttempts, RETRY_DELAYS_MS.length - 1)] ?? 0
    this.failedAttempts += 1
    // a random part keeps a whole room from returning in the same instant
    this.retryTimer = setTimeout(() => this.connect(), delay * (0.5 + Math.random() / 2))
  }

  private finish(reason: ClosedReason) {
    if (this.isClosed) return
    this.isClosed = true
    clearTimeout(this.retryTimer)
    this.socket?.abandon()
    this.socket = null
    for (const id of [...this.pending.keys()]) this.answer(id, { ok: false, error: reason })
    this.options.events.onStatus?.('closed')
    this.options.events.onClosed?.(reason)
  }
}

function isSeatRequest(command: ClientCommand): command is Extract<ClientCommand, { type: 'join' | 'claim_seat' }> {
  return command.type === 'join' || command.type === 'claim_seat'
}
