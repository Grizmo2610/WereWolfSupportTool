import type { OpenSocket } from '../../src/online/droppableSocket.ts'
import { AVATAR_COUNT, type RoomView } from '../../src/online/protocol.ts'
import { createSeatKey } from '../../src/online/randomHex.ts'
import { RoomClient, type ConnectionStatus } from '../../src/online/roomClient.ts'
import type { Behavior, PlayerAction, SeededRandom } from './behaviors.ts'

const PASSWORD = 'nguoi-choi-thu'

export interface SimulatedPlayerOptions {
  // the next names are tried when one is taken
  names: readonly string[]
  socketUrl: string
  openSocket: OpenSocket
  createRandom: (name: string) => SeededRandom
  behavior: Behavior
}

export class SimulatedPlayer {
  name = ''
  status: ConnectionStatus = 'connecting'
  view: RoomView | null = null
  private readonly options: SimulatedPlayerOptions
  private readonly client: RoomClient
  private readonly timers = new Set<ReturnType<typeof setTimeout>>()
  private hasEntered: () => void = () => undefined
  private stepId: string | null = null

  constructor(options: SimulatedPlayerOptions) {
    this.options = options
    this.client = new RoomClient({
      socketUrl: options.socketUrl,
      openSocket: options.openSocket,
      events: {
        onStatus: (status) => {
          this.status = status
          if (status === 'closed') this.stop()
        },
        onEntrance: () => this.hasEntered(),
        onView: (view) => this.receiveView(view),
      },
    })
  }

  async join(): Promise<boolean> {
    const entered = new Promise<void>((resolve) => {
      this.hasEntered = resolve
    })
    this.client.connect()
    await entered
    for (const name of this.options.names) {
      const avatar = 1 + Math.floor(this.options.createRandom(name)(0, 'avatar') * AVATAR_COUNT)
      const result = await this.client.send({
        type: 'join', as: 'player', name, password: PASSWORD, avatar, seatKey: createSeatKey(),
      })
      if (result.ok) {
        this.name = name
        this.runTurn(0)
        return true
      }
      if (result.error !== 'name_taken') break
    }
    this.stop()
    return false
  }

  stop() {
    this.timers.forEach(clearTimeout)
    this.timers.clear()
    this.hasEntered()
    this.client.close()
  }

  private receiveView(view: RoomView) {
    this.view = view
    if (view.stepId === this.stepId) return
    this.stepId = view.stepId
    for (const { afterMs, action } of this.options.behavior.getStepActions(view, this.getRandom())) {
      this.schedule(afterMs, () => {
        if (this.view?.gameId === view.gameId && this.stepId === view.stepId) this.act(action)
      })
    }
  }

  private runTurn(turn: number) {
    const next = this.options.behavior.getNextAction(turn, this.getRandom())
    if (!next) return
    this.schedule(next.afterMs, () => {
      this.act(next.action)
      this.runTurn(turn + 1)
    })
  }

  private act(action: PlayerAction) {
    if (action.kind === 'play') void this.client.send({ type: 'play', action: action.action })
    else if (action.kind === 'chat' && (!this.view?.game || this.view.game.writable.includes('public'))) {
      void this.client.send({ type: 'chat', channel: 'public', text: action.text })
    }
    else if (action.kind === 'drop') this.client.drop(action.forMs)
    else if (action.kind === 'leave') void this.client.send({ type: 'leave' })
  }

  private getRandom(): SeededRandom {
    return this.options.createRandom(this.name)
  }

  private schedule(afterMs: number, run: () => void) {
    const timer = setTimeout(() => {
      this.timers.delete(timer)
      run()
    }, afterMs)
    this.timers.add(timer)
  }
}
