import { DurableObject } from 'cloudflare:workers'

import type { Env } from './env.ts'

const MINUTE_MS = 60_000

const LIMITS = {
  create_room: { count: 5, windowMs: 60 * MINUTE_MS },
  wrong_code: { count: 20, windowMs: 10 * MINUTE_MS },
  // connections of an address that used up its wrong codes, so its players can still return to their seats
  seat_only: { count: 60, windowMs: 10 * MINUTE_MS },
} as const

type LimitKind = keyof typeof LIMITS

export type CodeTry = 'open' | 'seat_only' | 'refused'

const LONGEST_WINDOW_MS = Math.max(...Object.values(LIMITS).map((limit) => limit.windowMs))
const TRY_TIMEOUT_MS = 30_000

export class AddressLimiter extends DurableObject<Env> {
  // counted before the answer is known, so tries sent at the same time cannot pass together
  private openTries: number[] = []

  async takeRoomCreation(): Promise<boolean> {
    if (this.getRecentHits('create_room').length >= LIMITS.create_room.count) return false
    await this.addHit('create_room')
    return true
  }

  async startCodeTry(): Promise<CodeTry> {
    const now = Date.now()
    this.openTries = this.openTries.filter((at) => at > now - TRY_TIMEOUT_MS)
    if (this.getRecentHits('wrong_code').length + this.openTries.length < LIMITS.wrong_code.count) {
      this.openTries.push(now)
      return 'open'
    }
    if (this.getRecentHits('seat_only').length >= LIMITS.seat_only.count) return 'refused'
    await this.addHit('seat_only')
    return 'seat_only'
  }

  async finishCodeTry(isRoomFound: boolean) {
    this.openTries.shift()
    if (!isRoomFound) await this.addHit('wrong_code')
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
