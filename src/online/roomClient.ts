import { DroppableSocket, type OpenSocket } from './droppableSocket.ts'
import {
  getCloseReason,
  PROTOCOL_VERSION,
  type ChannelLine,
  type ClientCommand,
  type CloseReason,
  type CommandBody,
  type Entrance,
  type Hello,
  type LineCursor,
  type MemberId,
  type RejectCode,
  type RoomView,
  type ServerMessage,
  type StepRef,
} from './protocol.ts'
import { createRandomHex } from './randomHex.ts'

const RETRY_DELAYS_MS = [300, 1000, 2000, 4000, 8000, 15_000]
const RETRYABLE_CLOSE_REASONS: ReadonlySet<CloseReason> = new Set<CloseReason>(['silent', 'room_busy'])

export type ConnectionStatus = 'connecting' | 'open' | 'reconnecting' | 'closed'
export type ClosedReason = Exclude<CloseReason, 'silent' | 'room_busy'> | 'disconnected'
export type CommandResult = { ok: true } | { ok: false; error: RejectCode | ClosedReason; retryAfterMs?: number }

export interface RoomClientEvents {
  onStatus?: (status: ConnectionStatus) => void
  onEntrance?: (entrance: Entrance) => void
  onSeat?: (seatKey: string, view: RoomView) => void
  onSeatLost?: () => void
  onView?: (view: RoomView) => void
  onLines?: (lines: ChannelLine[]) => void
  onPresence?: (online: MemberId[]) => void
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
  resolve: (result: CommandResult) => void
}

export class RoomClient {
  private readonly options: RoomClientOptions
  private readonly pending = new Map<string, PendingCommand>()
  private readonly seenLineIds = new Set<string>()
  private readonly cursor: LineCursor = {}
  private socket: DroppableSocket | null = null
  private retryTimer: ReturnType<typeof setTimeout> | undefined
  private failedAttempts = 0
  private isGreeted = false
  private isClosed = false
  private seatKey: string | null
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
      onMessage: (data) => this.receive(JSON.parse(data) as ServerMessage),
      onDrop: (closeCode) => this.handleDrop(closeCode),
    })
  }

  // the page became visible or the network came back
  wake() {
    if (this.socket) return this.socket.probe()
    this.failedAttempts = 0
    this.connect()
  }

  // loses the connection on purpose and stays away until wake() or the end of the pause
  drop(pauseMs: number) {
    this.socket?.abandon()
    this.socket = null
    clearTimeout(this.retryTimer)
    this.options.events.onStatus?.('reconnecting')
    this.retryTimer = setTimeout(() => this.connect(), pauseMs)
  }

  send(body: CommandBody): Promise<CommandResult> {
    if (this.isClosed || !this.step) return Promise.resolve({ ok: false, error: 'disconnected' })
    const command: ClientCommand = { id: createRandomHex(16), ...this.step, ...body }
    return new Promise((resolve) => {
      this.pending.set(command.id, { command, resolve })
      if (this.isGreeted) this.socket?.send(JSON.stringify(command))
    })
  }

  close() {
    this.finish('disconnected')
  }

  private sendHello() {
    const seatKey = this.seatKey ?? this.getRequestedSeatKey()
    const hello: Hello = { type: 'hello', protocol: PROTOCOL_VERSION, cursor: this.cursor, ...(seatKey && { seatKey }) }
    this.socket?.send(JSON.stringify(hello))
  }

  private receive(message: ServerMessage) {
    const { events } = this.options
    switch (message.type) {
      case 'entrance':
        return this.receiveEntrance(message.entrance)
      case 'welcome':
        this.viewVersion = 0
        this.seatKey ??= this.getRequestedSeatKey()
        if (this.seatKey) events.onSeat?.(this.seatKey, message.view)
        this.receiveView(message.version, message.view)
        events.onPresence?.(message.online)
        this.receiveLines(message.lines)
        return this.finishGreeting()
      case 'view':
        return this.receiveView(message.version, message.view)
      case 'lines':
        return this.receiveLines(message.lines)
      case 'presence':
        return events.onPresence?.(message.online)
      case 'ack':
        return this.answer(message.id, { ok: true })
      case 'reject':
        if (!message.id) return
        return this.answer(message.id, { ok: false, error: message.code, retryAfterMs: message.retryAfterMs })
      case 'replaced':
        return this.finish('replaced')
    }
  }

  private receiveEntrance(entrance: Entrance) {
    this.step = { gameId: entrance.gameId, stepId: entrance.stepId }
    if (this.seatKey) {
      this.seatKey = null
      this.options.events.onSeatLost?.()
    }
    this.options.events.onEntrance?.(entrance)
    if (!this.isGreeted) this.finishGreeting()
  }

  private receiveView(version: number, view: RoomView) {
    if (version <= this.viewVersion) return
    this.viewVersion = version
    this.step = { gameId: view.gameId, stepId: view.stepId }
    this.options.events.onView?.(view)
  }

  private receiveLines(lines: ChannelLine[]) {
    const newLines = lines.filter((line) => !this.seenLineIds.has(line.id))
    for (const line of lines) {
      this.seenLineIds.add(line.id)
      this.cursor[line.channel] = line.id
    }
    if (newLines.length > 0) this.options.events.onLines?.(newLines)
  }

  // the answers of commands sent before a lost connection may be lost too, so they are asked for again
  private finishGreeting() {
    const isFirstGreeting = !this.isGreeted
    this.isGreeted = true
    this.failedAttempts = 0
    if (!isFirstGreeting) return
    this.options.events.onStatus?.('open')
    for (const { command } of [...this.pending.values()]) this.socket?.send(JSON.stringify(command))
  }

  private answer(id: string, result: CommandResult) {
    const pending = this.pending.get(id)
    // a seat that is already gone was left before its answer got lost
    const hasLeft = pending?.command.type === 'leave' && !result.ok && result.error === 'not_member'
    pending?.resolve(hasLeft ? { ok: true } : result)
    this.pending.delete(id)
  }

  private getRequestedSeatKey(): string | null {
    for (const { command } of [...this.pending.values()].reverse()) {
      if (command.type === 'join' || command.type === 'claim_seat') return command.seatKey
    }
    return null
  }

  private handleDrop(closeCode: number) {
    this.socket = null
    this.isGreeted = false
    const reason = getCloseReason(closeCode)
    if (reason && !RETRYABLE_CLOSE_REASONS.has(reason)) return this.finish(reason as ClosedReason)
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
    for (const { resolve } of this.pending.values()) resolve({ ok: false, error: reason })
    this.pending.clear()
    this.options.events.onStatus?.('closed')
    this.options.events.onClosed?.(reason)
  }
}
