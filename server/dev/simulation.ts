import { DurableObject } from 'cloudflare:workers'
import { parse } from 'yaml'

import namesFile from '../../content/names.yaml'
import type { Env } from '../env.ts'
import { handleRequest } from '../handleRequest.ts'
import { SIMULATED_HEADER } from './devHeaders.ts'
import { addPlayers, type GroupRequest } from './playerGroup.ts'
import type { SimulatedPlayer } from './simulatedPlayer.ts'

const DEVELOPMENT_ORIGIN = 'http://localhost:5173'
const KEEP_ALIVE_MS = 5000

// holds the simulated players of one room; they live in memory only and end with the development server
export class Simulation extends DurableObject<Env> {
  private players: SimulatedPlayer[] = []

  async add(code: string, request: GroupRequest): Promise<string[]> {
    const added = await addPlayers(request, {
      names: (parse(namesFile as string) as { names: string }).names.trim().split('\n'),
      socketUrl: `http://localhost/rooms/${code}/socket`,
      openSocket: (url) => this.openSocket(url),
    })
    this.players.push(...added)
    await this.ctx.storage.setAlarm(Date.now() + KEEP_ALIVE_MS)
    return added.map((player) => player.name)
  }

  list() {
    return this.players.map(({ name, status }) => ({ name, status }))
  }

  stop(): number {
    const stopped = this.players.length
    this.players.forEach((player) => player.stop())
    this.players = []
    return stopped
  }

  // an object without requests would be put to sleep together with its players
  override async alarm() {
    this.players = this.players.filter((player) => player.status !== 'closed')
    if (this.players.length > 0) await this.ctx.storage.setAlarm(Date.now() + KEEP_ALIVE_MS)
  }

  private async openSocket(url: string) {
    const headers = { Upgrade: 'websocket', Origin: DEVELOPMENT_ORIGIN, [SIMULATED_HEADER]: '1' }
    const { webSocket } = await handleRequest(new Request(url, { headers }), this.env)
    if (!webSocket) throw new Error('The room server refused the connection')
    webSocket.accept()
    return webSocket
  }
}
