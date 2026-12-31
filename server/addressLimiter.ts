import { DurableObject } from 'cloudflare:workers'

import type { Env } from './env.ts'
import { createId } from './secrets.ts'

const MINUTE_MS = 60_000

const LIMITS = {
  create_room: { count: 5, windowMs: 60 * MINUTE_MS },
  wrong_code: { count: 20, windowMs: 10 * MINUTE_MS },
  // connections of an address that used up its wrong codes, so its players can still return to their seats
  seat_only: { count: 60, windowMs: 10 * MINUTE_MS },
} as const

type LimitKind = keyof typeof LIMITS

export type CodeTry = { kind: 'open'; reservation: string | null } | { kind: 'seat_only' | 'refused' }

const LONGEST_WINDOW_MS = Math.max(...Object.values(LIMITS).map((limit) => limit.windowMs))
const TRY_TIMEOUT_MS = 30_000

export class AddressLimiter extends DurableObject<Env> {
  // counted before the answer is known, so tries sent at the same time cannot pass together
  private openTries = new Map<string, number>()

  async takeRoomCreation(): Promise<boolean> {
    if (this.getRecentHits('create_room').length >= LIMITS.create_room.count) return false
    await this.addHit('create_room')
    return true
  }

  async startCodeTry(): Promise<CodeTry> {
    const now = Date.now()
    for (const [reservation, at] of this.openTries) {
      if (at <= now - TRY_TIMEOUT_MS) {
        this.openTries.delete(reservation)
        await this.addHit('wrong_code')
      }
    }
    if (this.getRecentHits('wrong_code').length + this.openTries.size < LIMITS.wrong_code.count) {
      const reservation = createId()
      this.openTries.set(reservation, now)
      return { kind: 'open', reservation }
    }
    if (this.getRecentHits('seat_only').length >= LIMITS.seat_only.count) return { kind: 'refused' }
    await this.addHit('seat_only')
    return { kind: 'seat_only' }
  }

  async finishCodeTry(reservation: string | null, isRoomFound: boolean) {
    if (reservation !== null && this.openTries.delete(reservation) && !isRoomFound) await this.addHit('wrong_code')
  }

  override async alarm() {
    await this.ctx.storage.deleteAll()
  }

  private async addHit(kind: LimitKind) {
    this.ctx.storage.kv.put(kind, [...this.getRecentHits(kind), Date.now()])
    await this.ctx.storage.setAlarm(Date.now() + LONGEST_WINDOW_MS)
  }

  private getRecentHits(kind: LimitKind): number[] {
    const hits = this.ctx.storage.kv.get<number[]>(kind) ?? []
    return hits.filter((at) => at > Date.now() - LIMITS[kind].windowMs)
  }
}
