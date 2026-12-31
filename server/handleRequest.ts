import { CLOSE_CODES, normalizeRoomCode, type CloseReason } from '../src/online/protocol.ts'
import type { Env } from './env.ts'
import { ADDRESS_HEADER, SEAT_ONLY_HEADER } from './headers.ts'
import { isAllowedOrigin } from './origins.ts'
import { createRoomCode } from './secrets.ts'

const MAX_CODE_ATTEMPTS = 5
const SOCKET_PATH = /^\/rooms\/([^/]{1,20})\/socket$/

export async function handleRequest(request: Request, env: Env): Promise<Response> {
  const { pathname } = new URL(request.url)
  const origin = request.headers.get('Origin')
  if (!isAllowedOrigin(origin, env.ALLOWED_ORIGINS)) return new Response(null, { status: 403 })

  const socketCode = SOCKET_PATH.exec(pathname)?.[1]
  if (socketCode !== undefined) return openSocket(request, env, socketCode)
  if (pathname !== '/rooms') return new Response(null, { status: 404, headers: getCorsHeaders(origin) })
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: getCorsHeaders(origin) })
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: getCorsHeaders(origin) })
  return createRoom(request, env, origin)
}

async function createRoom(request: Request, env: Env, origin: string): Promise<Response> {
  const headers = getCorsHeaders(origin)
  if (!(await getLimiter(request, env).takeRoomCreation())) {
    return Response.json({ error: 'too_many_rooms' }, { status: 429, headers })
  }
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
    const code = createRoomCode()
    if (await env.ROOMS.getByName(code).create(code)) return Response.json({ code }, { status: 201, headers })
  }
  return Response.json({ error: 'server_error' }, { status: 503, headers })
}

async function openSocket(request: Request, env: Env, rawCode: string): Promise<Response> {
  if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return new Response(null, { status: 426 })
  const code = normalizeRoomCode(rawCode)
  if (!code) return refuseSocket('room_not_found')

  const limiter = getLimiter(request, env)
  const codeTry = await limiter.startCodeTry()
  if (codeTry.kind === 'refused') return refuseSocket('too_many_attempts')
  const headers = new Headers(request.headers)
  headers.set(ADDRESS_HEADER, getAddress(request))
  if (codeTry.kind === 'seat_only') headers.set(SEAT_ONLY_HEADER, '1')
  else headers.delete(SEAT_ONLY_HEADER)
  let isRoomFound = false
  try {
    const response = await env.ROOMS.getByName(code).fetch(new Request(request, { headers }))
    isRoomFound = response.status !== 404
    if (response.status === 101) return response
    return refuseSocket(codeTry.kind === 'open' ? 'room_not_found' : 'too_many_attempts')
  } finally {
    if (codeTry.kind === 'open') await limiter.finishCodeTry(codeTry.reservation, isRoomFound)
  }
}

// a browser page cannot read the status of a refused upgrade, only the code of a closed socket
function refuseSocket(reason: CloseReason): Response {
  const { 0: client, 1: server } = new WebSocketPair()
  server.accept()
  server.close(CLOSE_CODES[reason], reason)
  return new Response(null, { status: 101, webSocket: client })
}

function getLimiter(request: Request, env: Env) {
  return env.LIMITERS.getByName(getAddress(request))
}

function getAddress(request: Request): string {
  const address = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  if (!address.includes(':')) return address
  // one home gets a whole /64 of IPv6 addresses, so they count as one
  const [head = '', tail = ''] = address.split('::')
  const headParts = head.split(':').filter(Boolean)
  const tailParts = tail.split(':').filter(Boolean)
  const zeros = address.includes('::') ? Array<string>(Math.max(8 - headParts.length - tailParts.length, 0)).fill('0') : []
  return [...headParts, ...zeros, ...tailParts].slice(0, 4).join(':')
}

function getCorsHeaders(origin: string): Record<string, string> {
  return { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST', Vary: 'Origin' }
}
