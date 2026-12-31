import { CLOSE_CODES, PING, PONG, type CloseReason, type MemberId, type ServerMessage } from '../src/online/protocol.ts'

// kept with the socket, so it survives hibernation
export interface Connection {
  memberId: MemberId | null
  isGreeted: boolean
  address: string
  label: string | null
  openedAt: number
  viewVersion: number
  badMessages: number
}

export class Connections {
  private readonly ctx: DurableObjectState
  private readonly closed = new WeakSet<WebSocket>()

  constructor(ctx: DurableObjectState) {
    this.ctx = ctx
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(PING, PONG))
  }

  accept(socket: WebSocket, address: string, label: string | null) {
    this.ctx.acceptWebSocket(socket)
    this.update(socket, {
      memberId: null, isGreeted: false, address, label, openedAt: Date.now(), viewVersion: 0, badMessages: 0,
    })
  }

  list(): WebSocket[] {
    return this.ctx.getWebSockets().filter((socket) => socket.readyState === WebSocket.OPEN && !this.closed.has(socket))
  }

  get(socket: WebSocket): Connection {
    return socket.deserializeAttachment() as Connection
  }

  update(socket: WebSocket, connection: Connection) {
    socket.serializeAttachment(connection)
  }

  nextViewVersion(socket: WebSocket): number {
    const connection = this.get(socket)
    const viewVersion = connection.viewVersion + 1
    this.update(socket, { ...connection, viewVersion })
    return viewVersion
  }

  listOf(memberId: MemberId): WebSocket[] {
    return this.list().filter((socket) => this.get(socket).memberId === memberId)
  }

  getOnline(): Set<MemberId> {
    return new Set(this.list().flatMap((socket) => this.get(socket).memberId ?? []))
  }

  send(socket: WebSocket, message: ServerMessage) {
    try {
      socket.send(JSON.stringify(message))
    } catch {
      this.forget(socket)
    }
  }

  close(socket: WebSocket, reason: CloseReason) {
    this.forget(socket)
    try {
      socket.close(CLOSE_CODES[reason], reason)
    } catch {
      // the other side is already gone
    }
  }

  // a closing socket may still be listed by the runtime
  forget(socket: WebSocket) {
    this.closed.add(socket)
  }

  // a phone that lost its network never says goodbye, only its pings stop
  closeSilent(now: number, silenceMs: number, greetingMs: number) {
    for (const socket of this.list()) {
      const { openedAt, isGreeted } = this.get(socket)
      const lastPing = this.ctx.getWebSocketAutoResponseTimestamp(socket)?.getTime() ?? openedAt
      if (now - lastPing > silenceMs || (!isGreeted && now - openedAt > greetingMs)) this.close(socket, 'silent')
    }
  }
}
