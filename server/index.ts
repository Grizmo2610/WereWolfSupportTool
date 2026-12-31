import type { Env } from './env.ts'
import { handleRequest } from './handleRequest.ts'

export { AddressLimiter } from './addressLimiter.ts'
export { RoomObject } from './roomObject.ts'

export default { fetch: handleRequest } satisfies ExportedHandler<Env>
