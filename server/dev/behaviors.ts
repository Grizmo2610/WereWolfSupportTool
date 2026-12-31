import { randomFraction } from '../../src/core/random.ts'
import type { RoomView } from '../../src/online/protocol.ts'
import { chooseGameActions, type GameAction } from './gameChoices.ts'

export type PlayerAction =
  | { kind: 'play'; action: GameAction }
  | { kind: 'chat'; text: string }
  | { kind: 'drop'; forMs: number }
  | { kind: 'leave' }

export interface TimedAction {
  afterMs: number
  action: PlayerAction
}

// a number from 0 up to 1 that depends only on the seed, the player, the turn and the purpose
export type SeededRandom = (turn: number, purpose: string) => number

export interface Behavior {
  // what to do next in the room, or null to stay quiet for good
  getNextAction: (turn: number, random: SeededRandom) => TimedAction | null
  getStepActions: (view: RoomView, random: SeededRandom) => TimedAction[]
}

export const BEHAVIOR_NAMES = ['random', 'slow', 'scripted', 'idle', 'drop'] as const
export type BehaviorName = (typeof BEHAVIOR_NAMES)[number]

const CHAT_LINES = [
  'Chào cả làng', 'Đủ người chưa?', 'Bắt đầu đi', 'Mình sẵn sàng rồi', 'Ai làm chủ phòng thế?', 'Chờ mình chút',
  'Hôm nay chơi mấy ván?', 'Nhớ đừng lộ vai nhé', 'Mình đổi avatar rồi', 'Vui quá',
]
const noStepActions = () => []

export function createBehavior(name: BehaviorName, script: readonly TimedAction[]): Behavior {
  switch (name) {
    case 'random':
      return { getNextAction: chatSometimes, getStepActions: playStep }
    case 'slow':
      return { getNextAction: chatSometimes, getStepActions: playStepSlowly }
    case 'scripted':
      return { getNextAction: (turn) => script[turn] ?? null, getStepActions: noStepActions }
    case 'idle':
      return { getNextAction: () => null, getStepActions: noStepActions }
    case 'drop':
      return {
        getNextAction: (turn, random) => (turn % 2 === 0 ? chatSometimes(turn, random) : dropSometimes(turn, random)),
        getStepActions: playStep,
      }
  }
}

function playStep({ game }: RoomView, random: SeededRandom): TimedAction[] {
  if (!game) return []
  const randomForStep = (purpose: string) => random(game.round, game.stepId + ':' + purpose)
  const sharedVote = randomFraction(game.gameId, game.round, game.stepId + ':vote')
  return chooseGameActions(game, randomForStep, sharedVote).map((action) => ({ afterMs: 0, action: { kind: 'play', action } }))
}

// answers after a pause like a person, for scenarios about timing
function playStepSlowly(view: RoomView, random: SeededRandom): TimedAction[] {
  const pauseMs = getDelay(random(view.game?.round ?? 0, view.game?.stepId + ':delay'), 750, 2750)
  return playStep(view, random).map((step, index) => ({ ...step, afterMs: pauseMs + index * 250 }))
}

export function createSeededRandom(seed: string, playerName: string): SeededRandom {
  return (turn, purpose) => randomFraction(seed, turn, `${playerName}:${purpose}`)
}

function chatSometimes(turn: number, random: SeededRandom): TimedAction {
  const text = CHAT_LINES[Math.floor(random(turn, 'text') * CHAT_LINES.length)] ?? ''
  return { afterMs: getDelay(random(turn, 'delay'), 3000, 15_000), action: { kind: 'chat', text } }
}

function dropSometimes(turn: number, random: SeededRandom): TimedAction {
  return {
    afterMs: getDelay(random(turn, 'delay'), 2000, 6000),
    action: { kind: 'drop', forMs: getDelay(random(turn, 'pause'), 1000, 8000) },
  }
}

function getDelay(fraction: number, shortestMs: number, longestMs: number): number {
  return Math.round(shortestMs + fraction * (longestMs - shortestMs))
}
