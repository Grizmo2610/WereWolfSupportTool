import { CLOSE_CODES, PING, PONG, type CloseReason, type Entrance, type MemberId, type RoomView, type ServerMessage } from '../src/online/protocol.ts'
import { fingerprintView } from './secrets.ts'

const GREETING_MS = 30_000

// kept with the socket, so it survives hibernation
export interface Connection {
  memberId: MemberId | null
  isGreeted: boolean
  isSeatOnly: boolean
  address: string
  label: string | null
  openedAt: number
  viewVersion: number
  lastView?: string
  lastEntrance?: string
  badMessages: number
}

export class Connections {
  private readonly ctx: DurableObjectState
  private readonly closed = new WeakSet<WebSocket>()

  constructor(ctx: DurableObjectState) {
    this.ctx = ctx
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(PING, PONG))
  }

  accept(socket: WebSocket, visitor: Pick<Connection, 'address' | 'label' | 'isSeatOnly'>) {
    this.ctx.acceptWebSocket(socket)
    this.update(socket, {
      ...visitor, memberId: null, isGreeted: false, openedAt: Date.now(), viewVersion: 0, badMessages: 0,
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

  nextViewVersion(socket: WebSocket, view: RoomView, force: true): number
  nextViewVersion(socket: WebSocket, view: RoomView): number | null
  nextViewVersion(socket: WebSocket, view: RoomView, force = false): number | null {
    const connection = this.get(socket)
    const lastView = fingerprintView(JSON.stringify(view))
    if (!force && lastView === connection.lastView) return null
    const viewVersion = connection.viewVersion + 1
    this.update(socket, { ...connection, viewVersion, lastView })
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

  sendEntrance(socket: WebSocket, entrance: Entrance) {
    const connection = this.get(socket)
    const lastEntrance = fingerprintView(JSON.stringify(entrance))
    if (connection.lastEntrance === lastEntrance) return
    this.update(socket, { ...connection, lastEntrance })
    this.send(socket, { type: 'entrance', entrance })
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

  // people without a seat never keep out someone who returns to one: the most crowded address gives way first
  makeRoomForGuest(maxGuests: number) {
    const guests = this.list().filter((socket) => {
      const connection = this.get(socket)
      return connection.isGreeted && connection.memberId === null
    })
    if (guests.length < maxGuests) return
    const byAddress = Map.groupBy(guests, (socket) => this.get(socket).address)
    const crowd = [...byAddress.values()].reduce((largest, group) => (group.length > largest.length ? group : largest), [])
    const oldest = crowd.reduce((first, socket) => (this.get(socket).openedAt < this.get(first).openedAt ? socket : first))
    this.close(oldest, 'room_busy')
  }

  countPendingGreetings(): number {
    return this.list().filter((socket) => !this.get(socket).isGreeted).length
  }

  // a phone that lost its network never says goodbye, only its pings stop
  closeSilent(now: number, silenceMs: number) {
    this.list().filter((socket) => now >= this.getSilenceDeadline(socket, silenceMs))
      .forEach((socket) => this.close(socket, 'silent'))
  }

  getNextSilenceDeadline(silenceMs: number): number | null {
    const deadlines = this.list().map((socket) => this.getSilenceDeadline(socket, silenceMs))
    return deadlines.length > 0 ? Math.min(...deadlines) : null
  }

  private getSilenceDeadline(socket: WebSocket, silenceMs: number): number {
    const { openedAt, isGreeted } = this.get(socket)
    if (!isGreeted) return openedAt + GREETING_MS
    return (this.ctx.getWebSocketAutoResponseTimestamp(socket)?.getTime() ?? openedAt) + silenceMs
  }
}
