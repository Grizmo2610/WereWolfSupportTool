import { AddressLimiter, type CodeTry } from '../addressLimiter.ts'
import { RoomObject, type RoomLimits } from '../roomObject.ts'
import { SIMULATED_HEADER } from './devHeaders.ts'
import type { DevEnv } from './index.ts'

const SIMULATED_LABEL = 'Thử'
const LOOPBACK_ADDRESSES: ReadonlySet<string> = new Set(['127.0.0.1', '0:0:0:0', 'unknown'])

export class DevRoom extends RoomObject {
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
    return this.isThisComputer() ? 'open' : super.startCodeTry()
  }

  override async finishCodeTry(isRoomFound: boolean) {
    if (!this.isThisComputer()) await super.finishCodeTry(isRoomFound)
  }

  private isThisComputer(): boolean {
    return LOOPBACK_ADDRESSES.has(this.ctx.id.name ?? '')
  }
}
