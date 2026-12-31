import { PING, PONG } from './protocol.ts'

const OPEN_TIMEOUT_MS = 10_000
const PING_INTERVAL_MS = 25_000
const PONG_TIMEOUT_MS = 8000
const PROBE_TIMEOUT_MS = 4000
const NO_CLOSE_CODE = 1006

export interface RoomSocket {
  send: (data: string) => void
  close: () => void
  addEventListener: {
    (type: 'message', listener: (event: { data: unknown }) => void): void
    (type: 'close', listener: (event: { code: number }) => void): void
  }
}

// resolves once the socket is open
export type OpenSocket = (url: string) => Promise<RoomSocket>

interface SocketEvents {
  onOpen: () => void
  onPong: () => void
  onMessage: (data: string) => void
  onDrop: (closeCode: number) => void
}

// a phone that slept or changed network keeps a socket that looks open, so silence counts as a lost connection
export class DroppableSocket {
  private readonly events: SocketEvents
  private socket: RoomSocket | null = null
  private isGone = false
  private deadline: ReturnType<typeof setTimeout> | undefined
  private nextPing: ReturnType<typeof setTimeout> | undefined

  constructor(url: string, openSocket: OpenSocket, events: SocketEvents) {
    this.events = events
    this.expectAnswer(OPEN_TIMEOUT_MS)
    openSocket(url).then((socket) => this.attach(socket), () => this.drop(NO_CLOSE_CODE))
  }

  send(data: string) {
    try {
      this.socket?.send(data)
    } catch {
      this.drop(NO_CLOSE_CODE)
    }
  }

  probe() {
    if (this.socket) this.ping(PROBE_TIMEOUT_MS)
  }

  abandon() {
    this.isGone = true
    clearTimeout(this.deadline)
    clearTimeout(this.nextPing)
    this.socket?.close()
  }

  private attach(socket: RoomSocket) {
    if (this.isGone) return socket.close()
    this.socket = socket
    socket.addEventListener('message', ({ data }) => {
      if (this.isGone || typeof data !== 'string') return
      this.waitForNextPing()
      if (data === PONG) this.events.onPong()
      else this.events.onMessage(data)
    })
    socket.addEventListener('close', ({ code }) => this.drop(code))
    this.waitForNextPing()
    this.events.onOpen()
  }

  private waitForNextPing() {
    clearTimeout(this.deadline)
    clearTimeout(this.nextPing)
    this.nextPing = setTimeout(() => this.ping(PONG_TIMEOUT_MS), PING_INTERVAL_MS)
  }

  private ping(timeoutMs: number) {
    this.expectAnswer(timeoutMs)
    this.send(PING)
  }

  private expectAnswer(timeoutMs: number) {
    clearTimeout(this.deadline)
    this.deadline = setTimeout(() => this.drop(NO_CLOSE_CODE), timeoutMs)
  }

  private drop(closeCode: number) {
    if (this.isGone) return
    this.abandon()
    this.events.onDrop(closeCode)
  }
}
