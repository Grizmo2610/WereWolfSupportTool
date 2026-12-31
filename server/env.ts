import type { AddressLimiter } from './addressLimiter.ts'
import type { RoomObject } from './roomObject.ts'

export interface Env {
  ROOMS: DurableObjectNamespace<RoomObject>
  LIMITERS: DurableObjectNamespace<AddressLimiter>
  // comma separated; a port may be written as *
  ALLOWED_ORIGINS: string
}
