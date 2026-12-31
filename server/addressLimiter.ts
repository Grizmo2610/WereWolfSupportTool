import { DurableObject } from 'cloudflare:workers'

import type { Env } from './env.ts'

const MINUTE_MS = 60_000

const LIMITS = {
  create_room: { count: 5, windowMs: 60 * MINUTE_MS },
  wrong_code: { count: 20, windowMs: 10 * MINUTE_MS },
} as const

export type LimitKind = keyof typeof LIMITS

const LONGEST_WINDOW_MS = Math.max(...Object.values(LIMITS).map((limit) => limit.windowMs))

export class AddressLimiter extends DurableObject<Env> {
  isBlocked(kind: LimitKind): boolean {
    return this.getRecentHits(kind).length >= LIMITS[kind].count
  }

  async take(kind: LimitKind): Promise<boolean> {
    if (this.isBlocked(kind)) return false
    this.ctx.storage.kv.put(kind, [...this.getRecentHits(kind), Date.now()])
    await this.ctx.storage.setAlarm(Date.now() + LONGEST_WINDOW_MS)
    return true
  }

  override async alarm() {
    await this.ctx.storage.deleteAll()
  }

  private getRecentHits(kind: LimitKind): number[] {
    const hits = this.ctx.storage.kv.get<number[]>(kind) ?? []
    return hits.filter((at) => at > Date.now() - LIMITS[kind].windowMs)
  }
}
