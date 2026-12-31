import { shuffle } from '../../src/core/random.ts'
import type { OpenSocket } from '../../src/online/droppableSocket.ts'
import { MAX_ROOM_PLAYERS } from '../../src/online/protocol.ts'
import {
  BEHAVIOR_NAMES,
  createBehavior,
  createSeededRandom,
  type BehaviorName,
  type PlayerAction,
  type TimedAction,
} from './behaviors.ts'
import { SimulatedPlayer } from './simulatedPlayer.ts'

export interface GroupRequest {
  count: number
  behavior: BehaviorName
  seed: string
  script: TimedAction[]
}

export function parseGroupRequest(value: unknown): GroupRequest | null {
  const { count = 1, behavior = 'random', seed = 'thu', script = [] } = (value ?? {}) as Record<string, unknown>
  const isValid = Number.isInteger(count) && (count as number) >= 1 && (count as number) <= MAX_ROOM_PLAYERS
    && BEHAVIOR_NAMES.some((name) => name === behavior)
    && typeof seed === 'string'
    && Array.isArray(script) && script.every(isTimedAction)
  return isValid ? ({ count, behavior, seed, script } as GroupRequest) : null
}

// one after another, so the same seed always gives the same names in the same seats
export async function addPlayers(
  { count, behavior, seed, script }: GroupRequest,
  { names, socketUrl, openSocket }: { names: readonly string[]; socketUrl: string; openSocket: OpenSocket },
): Promise<SimulatedPlayer[]> {
  const candidates = shuffle(names, seed, 'names')
  const players: SimulatedPlayer[] = []
  for (let added = 0; added < count; added++) {
    const usedNames = new Set(players.map((player) => player.name))
    const player = new SimulatedPlayer({
      names: candidates.filter((name) => !usedNames.has(name)),
      socketUrl,
      openSocket,
      createRandom: (name) => createSeededRandom(seed, name),
      behavior: createBehavior(behavior, script),
    })
    if (!(await player.join())) break
    players.push(player)
  }
  return players
}

function isTimedAction(value: unknown): value is TimedAction {
  const { afterMs, action } = (value ?? {}) as { afterMs?: unknown; action?: Partial<Record<string, unknown>> }
  if (typeof afterMs !== 'number' || afterMs < 0) return false
  const kind = action?.kind as PlayerAction['kind'] | undefined
  if (kind === 'chat') return typeof action?.text === 'string'
  return kind === 'drop' ? typeof action?.forMs === 'number' : kind === 'leave'
}
