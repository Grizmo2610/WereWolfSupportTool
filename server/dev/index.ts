import { normalizeRoomCode } from '../../src/online/protocol.ts'
import type { Env } from '../env.ts'
import { handleRequest } from '../handleRequest.ts'
import { isAllowedOrigin } from '../origins.ts'
import { FAKE_ADDRESS_HEADER } from './devHeaders.ts'
import type { DevRoom } from './devRoom.ts'
import { parseGroupRequest } from './playerGroup.ts'
import type { Simulation } from './simulation.ts'

export { DevAddressLimiter as AddressLimiter, DevRoom as RoomObject } from './devRoom.ts'
export { Simulation } from './simulation.ts'

export interface DevEnv extends Env {
  ROOMS: DurableObjectNamespace<DevRoom>
  SIMULATIONS: DurableObjectNamespace<Simulation>
  DEV_HANDOVER_MS?: string
  DEV_ROOM_LIFETIME_MS?: string
  DEV_SILENCE_MS?: string
  DEV_MAX_LINES?: string
}

const PLAYERS_PATH = /^\/dev\/rooms\/([^/]+)\/players$/
const FAIL_SAVES_PATH = /^\/dev\/rooms\/([^/]+)\/fail-saves$/

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url)
    const failSavesCode = FAIL_SAVES_PATH.exec(pathname)?.[1]
    if (failSavesCode !== undefined) return failSaves(request, env, failSavesCode)
    const playersCode = PLAYERS_PATH.exec(pathname)?.[1]
    if (playersCode !== undefined) return handlePlayers(request, env, playersCode)
    const fakeAddress = request.headers.get(FAKE_ADDRESS_HEADER)
    if (!fakeAddress) return handleRequest(request, env)
    const headers = new Headers(request.headers)
    headers.set('CF-Connecting-IP', fakeAddress)
    return handleRequest(new Request(request, { headers }), env)
  },
} satisfies ExportedHandler<DevEnv>

async function failSaves(request: Request, env: DevEnv, rawCode: string): Promise<Response> {
  if (request.method !== 'POST') return new Response(null, { status: 405 })
  const origin = request.headers.get('Origin')
  if (origin && !isAllowedOrigin(origin, env.ALLOWED_ORIGINS)) return new Response(null, { status: 403 })
  const code = normalizeRoomCode(rawCode)
  const count: unknown = await request.json().catch(() => null)
  if (!code || typeof count !== 'number' || !Number.isInteger(count) || count < 0 || count > 10) {
    return new Response(null, { status: 400 })
  }
  await env.ROOMS.getByName(code).failNextGameSaves(count)
  return new Response(null, { status: 204 })
}

async function handlePlayers(request: Request, env: DevEnv, rawCode: string): Promise<Response> {
  const origin = request.headers.get('Origin')
  if (origin && !isAllowedOrigin(origin, env.ALLOWED_ORIGINS)) return new Response(null, { status: 403 })
  const headers = {
    'Access-Control-Allow-Origin': origin ?? '',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE',
    'Access-Control-Allow-Headers': 'Content-Type',
  }
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })

  const code = normalizeRoomCode(rawCode)
  if (!code) return Response.json({ error: 'bad_code' }, { status: 400, headers })
  const simulation = env.SIMULATIONS.getByName(code)
  if (request.method === 'GET') return Response.json({ players: await simulation.list() }, { headers })
  if (request.method === 'DELETE') return Response.json({ stopped: await simulation.stop() }, { headers })

  const group = parseGroupRequest(await request.json().catch(() => null))
  if (!group) return Response.json({ error: 'invalid' }, { status: 400, headers })
  return Response.json({ added: await simulation.add(code, group) }, { headers })
}
