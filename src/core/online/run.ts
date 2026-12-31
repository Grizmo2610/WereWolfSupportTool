import { appendEvent, getGameState } from '../game.ts'
import { applyEvent } from '../reducer.ts'
import type { EventInput, Game, GameState } from '../types.ts'
import type { ChannelId, ChannelLine, LineBody, OnlineGame, PlayerId, StepResult } from './types.ts'

// one step in progress; the state objects themselves are never changed in place
export interface Run {
  state: OnlineGame
  core: GameState
  now: number
  lines: ChannelLine[]
  problems: EventInput['type'][]
  answer?: LineBody
}

// a game object never changes, so its replayed state can be kept
const states = new WeakMap<Game, GameState>()

export function readCore(game: Game): GameState {
  const known = states.get(game)
  if (known) return known
  const state = getGameState(game)
  states.set(game, state)
  return state
}

export function startRun(state: OnlineGame, now: number): Run {
  return { state, core: readCore(state.game), now, lines: [], problems: [] }
}

export function finishRun({ state, lines, problems, answer }: Run): StepResult {
  return { state, lines, problems, ...(answer && { answer }) }
}

export function change(run: Run, changes: Partial<OnlineGame>) {
  run.state = { ...run.state, ...changes }
}

// core returns the same game when it refuses an event
export function send(run: Run, input: EventInput): boolean {
  const game = appendEvent(run.state.game, run.core, input)
  if (game === run.state.game) {
    run.problems.push(input.type)
    return false
  }
  change(run, { game })
  run.core = game.events.slice(-1).reduce(applyEvent, run.core)
  states.set(game, run.core)
  return true
}

export function say(run: Run, channel: ChannelId, body: LineBody) {
  run.lines.push({ order: run.state.lineCount, channel, body })
  change(run, { lineCount: run.state.lineCount + 1 })
}

export function tell(run: Run, playerId: PlayerId, body: LineBody) {
  say(run, `private:${playerId}`, body)
}
