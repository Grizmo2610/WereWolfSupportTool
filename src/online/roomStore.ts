import { create } from 'zustand'

import { getRoomServer, openBrowserSocket, watchWake } from './browser.ts'
import {
  normalizeRoomCode,
  type ChannelId,
  type ChannelLine,
  type CommandBody,
  type Entrance,
  type HostCommand,
  type MemberId,
  type MemberKind,
  type RoomMember,
  type RoomSettings,
  type RoomView,
} from './protocol.ts'
import { createSeatKey } from './randomHex.ts'
import { RoomClient, type ClosedReason, type CommandResult, type ConnectionStatus } from './roomClient.ts'
import { forgetSeat, loadSavedSeats, saveSeat, type SavedSeat } from './seatStorage.ts'

const CREATE_TIMEOUT_MS = 15_000

export type OnlineError =
  | Extract<CommandResult, { ok: false }>['error']
  | 'unavailable'
  | 'bad_code'
  | 'network'
  | 'too_many_rooms'
  | 'server_error'

export type ActionResult = { ok: true } | { ok: false; error: OnlineError; retryAfterMs?: number }

export interface OnlineMember extends RoomMember {
  isOnline: boolean
  isHost: boolean
  isYou: boolean
}

export interface OnlineRoom extends Omit<RoomView, 'members'> {
  members: OnlineMember[]
}

interface RoomState {
  isAvailable: boolean
  status: 'idle' | ConnectionStatus
  code: string | null
  // set while you have no seat in the room
  entrance: Entrance | null
  // set once you have a seat; stays while reconnecting
  room: OnlineRoom | null
  lines: ChannelLine[]
  closedReason: ClosedReason | null
  error: { code: OnlineError; retryAfterMs?: number } | null
  savedSeats: SavedSeat[]
}

interface RoomActions {
  createRoom: () => Promise<ActionResult>
  openRoom: (code: string) => ActionResult
  join: (profile: { name: string; password: string; avatar: number; as?: MemberKind }) => Promise<ActionResult>
  claimSeat: (credentials: { name: string; password: string }) => Promise<ActionResult>
  setProfile: (profile: { name: string; avatar: number }) => Promise<ActionResult>
  sendChat: (text: string, channel?: ChannelId) => Promise<ActionResult>
  setSettings: (settings: RoomSettings) => Promise<ActionResult>
  setSeatOrder: (order: MemberId[]) => Promise<ActionResult>
  transferHost: (memberId: MemberId) => Promise<ActionResult>
  allowPasswordReset: (memberId: MemberId) => Promise<ActionResult>
  removeMember: (memberId: MemberId) => Promise<ActionResult>
  startGame: () => Promise<ActionResult>
  retrySave: () => Promise<ActionResult>
  // gives the seat back
  leaveRoom: () => Promise<ActionResult>
  // goes away but keeps the seat for later
  disconnect: () => void
  clearError: () => void
  refreshSavedSeats: () => void
}

const NO_ROOM = { code: null, entrance: null, room: null, lines: [], closedReason: null, error: null }

let client: RoomClient | null = null
let stopWatchingWake: (() => void) | null = null

export const useRoomStore = create<RoomState & RoomActions>((set) => {
  const fail = (error: OnlineError, retryAfterMs?: number): ActionResult => {
    set({ error: { code: error, retryAfterMs } })
    return { ok: false, error, retryAfterMs }
  }

  const send = async (body: CommandBody): Promise<ActionResult> => {
    set({ error: null })
    const result: CommandResult = client ? await client.send(body) : { ok: false, error: 'disconnected' }
    return result.ok ? result : fail(result.error, result.retryAfterMs)
  }

  const sendHost = (command: HostCommand) => send({ type: 'host', command })

  const stopClient = () => {
    const oldClient = client
    client = null
    stopWatchingWake?.()
    stopWatchingWake = null
    oldClient?.close()
  }

  const startClient = (server: string, code: string) => {
    stopClient()
    const savedSeat = loadSavedSeats().find((seat) => seat.code === code)
    set({ ...NO_ROOM, code, status: 'connecting' })
    const newClient = createClient(server, code, savedSeat?.seatKey ?? null)
    client = newClient
    stopWatchingWake = watchWake(() => newClient.wake())
    newClient.connect()
  }

  const createClient = (server: string, code: string, seatKey: string | null): RoomClient => {
    // a closed client may still report once, and must not touch the room opened after it
    const update = (change: (state: RoomState) => Partial<RoomState>) => {
      if (client === newClient) set(change)
    }
    const newClient = new RoomClient({
      socketUrl: `${server.replace(/^http/, 'ws')}/rooms/${code}/socket`,
      openSocket: openBrowserSocket,
      seatKey,
      events: {
        onStatus: (status) => update(() => ({ status })),
        onEntrance: (entrance) => update(() => ({ entrance, room: null, lines: [] })),
        onSeat: (newSeatKey, view) => {
          const you = view.members.find((member) => member.id === view.youId)
          if (you) saveSeat({ code, seatKey: newSeatKey, name: you.name, avatar: you.avatar })
          update(() => ({ entrance: null, savedSeats: loadSavedSeats() }))
        },
        onSeatLost: () => {
          forgetSeat(code)
          update(() => ({ savedSeats: loadSavedSeats() }))
        },
        onView: (view) => update(({ room }) => ({ room: toOnlineRoom(view, getOnlineIds(room)) })),
        onPresence: (online) => update(({ room }) => ({ room: room && toOnlineRoom(room, online) })),
        onLines: (lines) => update((state) => ({ lines: [...state.lines, ...lines] })),
        onClosed: (reason) => {
          if (reason === 'left' || reason === 'removed' || reason === 'room_not_found') forgetSeat(code)
          update(() => ({ closedReason: reason, savedSeats: loadSavedSeats() }))
        },
      },
    })
    return newClient
  }

  return {
    ...NO_ROOM,
    isAvailable: getRoomServer() !== null,
    status: 'idle',
    savedSeats: [],

    createRoom: async () => {
      const server = getRoomServer()
      if (!server) return fail('unavailable')
      set({ error: null })
      const created = await requestRoom(server)
      if ('error' in created) return fail(created.error)
      startClient(server, created.code)
      return { ok: true }
    },
    openRoom: (text) => {
      const server = getRoomServer()
      const code = normalizeRoomCode(text)
      if (!server) return fail('unavailable')
      if (!code) return fail('bad_code')
      startClient(server, code)
      return { ok: true }
    },
    join: ({ name, password, avatar, as = 'player' }) =>
      send({ type: 'join', as, name, password, avatar, seatKey: createSeatKey() }),
    claimSeat: ({ name, password }) => send({ type: 'claim_seat', name, password, seatKey: createSeatKey() }),
    setProfile: ({ name, avatar }) => send({ type: 'set_profile', name, avatar }),
    sendChat: (text, channel = 'public') => send({ type: 'chat', channel, text }),
    setSettings: (settings) => sendHost({ name: 'set_settings', settings }),
    setSeatOrder: (order) => sendHost({ name: 'set_seat_order', order }),
    transferHost: (memberId) => sendHost({ name: 'transfer_host', memberId }),
    allowPasswordReset: (memberId) => sendHost({ name: 'allow_password_reset', memberId }),
    removeMember: (memberId) => sendHost({ name: 'remove_member', memberId }),
    startGame: () => sendHost({ name: 'start' }),
    retrySave: () => sendHost({ name: 'retry_save' }),
    leaveRoom: () => send({ type: 'leave' }),
    disconnect: () => {
      stopClient()
      set({ ...NO_ROOM, status: 'idle', savedSeats: loadSavedSeats() })
    },
    clearError: () => set({ error: null }),
    refreshSavedSeats: () => set({ savedSeats: loadSavedSeats() }),
  }
})

async function requestRoom(server: string): Promise<{ code: string } | { error: OnlineError }> {
  try {
    const response = await fetch(`${server}/rooms`, { method: 'POST', signal: AbortSignal.timeout(CREATE_TIMEOUT_MS) })
    if (response.status === 429) return { error: 'too_many_rooms' }
    return response.ok ? ((await response.json()) as { code: string }) : { error: 'server_error' }
  } catch {
    return { error: 'network' }
  }
}

function toOnlineRoom(view: Omit<RoomView, 'members'> & { members: readonly RoomMember[] }, online: readonly MemberId[]): OnlineRoom {
  return {
    ...view,
    members: view.members.map((member) => ({
      ...member,
      isOnline: online.includes(member.id),
      isHost: member.id === view.hostId,
      isYou: member.id === view.youId,
    })),
  }
}

function getOnlineIds(room: OnlineRoom | null): MemberId[] {
  return room ? room.members.filter((member) => member.isOnline).map((member) => member.id) : []
}
