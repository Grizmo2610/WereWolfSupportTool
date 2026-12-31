import { SEAT_LIFETIME_MS } from './protocol.ts'

const STORAGE_KEY = 'werewolf-online-seats'
const TOUCH_INTERVAL_MS = 60 * 60 * 1000

export interface SavedSeat {
  code: string
  seatKey: string
  name: string
  avatar: number
  lastUsedAt: number
}

// used alone when the browser refuses storage, so the seat lives as long as the page
let seatsInMemory: SavedSeat[] = []

// newest first
export function loadSavedSeats(): SavedSeat[] {
  const oldest = Date.now() - SEAT_LIFETIME_MS
  const seats = readSeats()
  const liveSeats = seats.filter((seat) => seat.lastUsedAt > oldest)
  if (liveSeats.length < seats.length) writeSeats(liveSeats)
  return liveSeats.sort((a, b) => b.lastUsedAt - a.lastUsedAt)
}

export function saveSeat(seat: Omit<SavedSeat, 'lastUsedAt'>) {
  writeSeats([{ ...seat, lastUsedAt: Date.now() }, ...loadSavedSeats().filter((other) => other.code !== seat.code)])
}

// called after every confirmed action, so it writes only once in a while
export function touchSeat(code: string) {
  const seat = loadSavedSeats().find((saved) => saved.code === code)
  if (seat && Date.now() - seat.lastUsedAt > TOUCH_INTERVAL_MS) saveSeat(seat)
}

export function forgetSeat(code: string) {
  writeSeats(loadSavedSeats().filter((seat) => seat.code !== code))
}

function readSeats(): SavedSeat[] {
  try {
    const text = localStorage.getItem(STORAGE_KEY)
    if (text === null) return seatsInMemory
    const saved: unknown = JSON.parse(text)
    return Array.isArray(saved) ? saved.filter(isSavedSeat) : []
  } catch {
    return seatsInMemory
  }
}

function writeSeats(seats: SavedSeat[]) {
  seatsInMemory = seats
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seats))
  } catch {
    // the seats stay available until the page closes
  }
}

function isSavedSeat(value: unknown): value is SavedSeat {
  if (typeof value !== 'object' || value === null) return false
  const seat = value as Partial<Record<keyof SavedSeat, unknown>>
  return typeof seat.code === 'string'
    && typeof seat.seatKey === 'string'
    && typeof seat.name === 'string'
    && typeof seat.avatar === 'number'
    && typeof seat.lastUsedAt === 'number'
}
