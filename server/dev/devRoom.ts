import { AddressLimiter, type LimitKind } from '../addressLimiter.ts'
import { RoomObject, type RoomTimings } from '../roomObject.ts'
import { SIMULATED_HEADER } from './devHeaders.ts'
import type { DevEnv } from './index.ts'

const SIMULATED_LABEL = 'Thử'
const LOOPBACK_ADDRESSES: ReadonlySet<string> = new Set(['127.0.0.1', '0:0:0:0', 'unknown'])

export class DevRoom extends RoomObject {
  protected override getTimings(): RoomTimings {
    const { DEV_HANDOVER_MS, DEV_ROOM_LIFETIME_MS } = this.env as DevEnv
    const normal = super.getTimings()
    return {
      handoverMs: Number(DEV_HANDOVER_MS) || normal.handoverMs,
      lifetimeMs: Number(DEV_ROOM_LIFETIME_MS) || normal.lifetimeMs,
    }
  }

  protected override getVisitorLabel(request: Request): string | null {
    return request.headers.has(SIMULATED_HEADER) ? SIMULATED_LABEL : null
  }
}

// everything on this computer shares one address, which would soon use up the limits
export class DevAddressLimiter extends AddressLimiter {
  override isBlocked(kind: LimitKind): boolean {
    return !this.isThisComputer() && super.isBlocked(kind)
  }

  override async take(kind: LimitKind): Promise<boolean> {
    return this.isThisComputer() || super.take(kind)
  }

  private isThisComputer(): boolean {
    return LOOPBACK_ADDRESSES.has(this.ctx.id.name ?? '')
  }
}
