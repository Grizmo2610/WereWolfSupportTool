import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import { parse } from 'yaml'

import type { RoomSocket } from '../../src/online/droppableSocket.ts'
import { normalizeRoomCode } from '../../src/online/protocol.ts'
import { SIMULATED_HEADER } from './devHeaders.ts'
import { addPlayers, parseGroupRequest } from './playerGroup.ts'

const USAGE = `Usage: npm run players -- [room code] [--count 8] [--behavior random|slow|scripted|idle|drop]
  [--seed text] [--script file.json] [--server http://localhost:8787]
Without a room code a new room is created. Ctrl+C removes the connections, the seats stay.
`
const NAMES_FILE = new URL('../../content/names.yaml', import.meta.url)
const headers = { Origin: 'http://localhost:5173', [SIMULATED_HEADER]: '1' }

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    count: { type: 'string', default: '7' },
    behavior: { type: 'string', default: 'random' },
    seed: { type: 'string', default: 'thu' },
    script: { type: 'string' },
    server: { type: 'string', default: 'http://localhost:8787' },
  },
})

const group = parseGroupRequest({
  count: Number(values.count),
  behavior: values.behavior,
  seed: values.seed,
  script: values.script === undefined ? [] : JSON.parse(readFileSync(values.script, 'utf8')),
})
const code = positionals[0] === undefined ? await createRoom() : normalizeRoomCode(positionals[0])

if (!group || !code) {
  process.stderr.write(USAGE)
  process.exitCode = 1
} else {
  const players = await addPlayers(group, {
    names: (parse(readFileSync(NAMES_FILE, 'utf8')) as { names: string }).names.trim().split('\n'),
    socketUrl: `${values.server.replace(/^http/, 'ws')}/rooms/${code}/socket`,
    openSocket,
  })
  process.stdout.write(`Room ${code}: ${players.map((player) => player.name).join(', ') || 'nobody could join'}\n`)
}

async function createRoom(): Promise<string | null> {
  const response = await fetch(`${values.server}/rooms`, { method: 'POST', headers })
  return response.ok ? ((await response.json()) as { code: string }).code : null
}

function openSocket(url: string): Promise<RoomSocket> {
  return new Promise((resolve, reject) => {
    // Node accepts headers here, which the shared type of WebSocket does not know
    const socket = new WebSocket(url, { headers } as unknown as string[])
    socket.addEventListener('open', () => resolve(socket as unknown as RoomSocket))
    socket.addEventListener('close', reject)
  })
}
