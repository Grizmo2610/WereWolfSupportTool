import { replay } from './reducer.ts'
import { isSeatOrderAllowed } from './seats.ts'
import type { EventInput, Game, GameEvent, GameSetup, GameState } from './types.ts'

export const SCHEMA_VERSION = 1

export function createGame(setup: GameSetup, id: string, createdAt: string): Game {
  return { ...setup, schemaVersion: SCHEMA_VERSION, id, createdAt, status: 'active', events: [], revision: 1 }
}

export function getGameState(game: Game): GameState {
  return replay(game, game.events)
}

export function appendEvent(game: Game, state: GameState, input: EventInput): Game {
  if (input.type === 'reorder_seats' && !isSeatOrderAllowed(state, input.data.seatOrder)) return game
  const event: GameEvent = {
    actorIds: [],
    targetIds: [],
    ...input,
    seq: game.events.length + 1,
    round: state.round,
    phase: state.phase,
  }
  return withEvents(game, [...game.events, event])
}

export function undoLastStep(game: Game): Game {
  return withEvents(game, game.events.slice(0, findUndoIndex(game)))
}

export function getUndoEvent(game: Game): GameEvent | undefined {
  return game.events[findUndoIndex(game)]
}

// moving to the next turn decides nothing, so undo also drops the decision before it
function findUndoIndex(game: Game): number {
  const index = game.events.findLastIndex((event) => event.type !== 'next_turn')
  return Math.max(index, 0)
}

function withEvents(game: Game, events: GameEvent[]): Game {
  const { status, winner } = replay(game, events)
  return { ...game, events, revision: game.revision + 1, status, winner: winner ?? undefined }
}
