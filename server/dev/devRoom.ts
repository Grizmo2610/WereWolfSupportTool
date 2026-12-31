import { AddressLimiter, type CodeTry } from '../addressLimiter.ts'
import { RoomObject, type RoomLimits } from '../roomObject.ts'
import { SIMULATED_HEADER } from './devHeaders.ts'
import type { DevEnv } from './index.ts'

const SIMULATED_LABEL = 'Thử'
const SAVE_FAILURES_KEY = 'dev-game-save-failures'
const LOOPBACK_ADDRESSES: ReadonlySet<string> = new Set(['127.0.0.1', '0:0:0:0', 'unknown'])

export class DevRoom extends RoomObject {
  failNextGameSaves(count: number) {
    this.ctx.storage.kv.put(SAVE_FAILURES_KEY, count)
  }

  protected override beforeGameSave() {
    if ((this.ctx.storage.kv.get<number>(SAVE_FAILURES_KEY) ?? 0) > 0) {
      throw new Error('Forced failure of a game transition')
    }
  }

  protected override afterFailedGameSave() {
    const remaining = this.ctx.storage.kv.get<number>(SAVE_FAILURES_KEY) ?? 0
    if (remaining > 0) this.ctx.storage.kv.put(SAVE_FAILURES_KEY, remaining - 1)
  }

  protected override getLimits(): RoomLimits {
    const { DEV_HANDOVER_MS, DEV_ROOM_LIFETIME_MS, DEV_SILENCE_MS, DEV_MAX_LINES } = this.env as DevEnv
    const normal = super.getLimits()
    return {
      handoverMs: Number(DEV_HANDOVER_MS) || normal.handoverMs,
      lifetimeMs: Number(DEV_ROOM_LIFETIME_MS) || normal.lifetimeMs,
      silenceMs: Number(DEV_SILENCE_MS) || normal.silenceMs,
      maxLines: Number(DEV_MAX_LINES) || normal.maxLines,
    }
  }

  protected override getVisitorLabel(request: Request): string | null {
    return request.headers.has(SIMULATED_HEADER) ? SIMULATED_LABEL : null
  }
}

// everything on this computer shares one address, which would soon use up the limits
export class DevAddressLimiter extends AddressLimiter {
  override async takeRoomCreation(): Promise<boolean> {
    return this.isThisComputer() || super.takeRoomCreation()
  }

  override async startCodeTry(): Promise<CodeTry> {
    return this.isThisComputer() ? { kind: 'open', reservation: null } : super.startCodeTry()
  }

  private isThisComputer(): boolean {
    return LOOPBACK_ADDRESSES.has(this.ctx.id.name ?? '')
  }
}
