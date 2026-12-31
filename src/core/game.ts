import { canShootAt } from './bounty.ts'
import { canAskSpirit, canGiveClue, canPardon, canRevealSpirit, getLynchVictimId, isInGame, isVoteImmune } from './day.ts'
import { getCurrentTurn, isActionComplete } from './night.ts'
import { DEFAULT_CHOICE_OPTIONS, DEFAULT_RULE_OPTIONS } from './options.ts'
import { applyEvent, replay } from './reducer.ts'
import { canTakeRelic } from './relic.ts'
import { isSeatOrderAllowed } from './seats.ts'
import { getNamedActor } from './players.ts'
import type { EventInput, Game, GameEvent, GameSetup, GameState } from './types.ts'

export const SCHEMA_VERSION = 1

const NIGHT_STEPS: ReadonlySet<EventInput['type']> = new Set<EventInput['type']>([
  'night_action', 'skip_action', 'next_turn', 'resolve_night',
])

export function createGame(setup: GameSetup, id: string, createdAt: string): Game {
  const options = {
    ...setup.options,
    wolf_cub_lynch: setup.options.wolf_cub_lynch ?? DEFAULT_RULE_OPTIONS.wolf_cub_lynch,
    clairvoyant_sides: setup.options.clairvoyant_sides ?? DEFAULT_CHOICE_OPTIONS.clairvoyant_sides,
    scapegoat_min_voters: setup.options.scapegoat_min_voters ?? DEFAULT_CHOICE_OPTIONS.scapegoat_min_voters,
  }
  const rules = { roleChangesAtNight: true, delayedBites: true, thirdSideRules: true, princeVoteImmunity: true } as const
  return { ...setup, ...rules, options, schemaVersion: SCHEMA_VERSION, id, createdAt, status: 'active', events: [], revision: 1 }
}

export function getGameState(game: Game): GameState {
  return replay(game, game.events)
}

export function appendEvent(game: Game, state: GameState, input: EventInput): Game {
  if (input.type === 'reorder_seats' && !isSeatOrderAllowed(state, input.data.seatOrder)) return game
  if (input.type === 'night_action' || input.type === 'bonus_action') {
    const turn = input.type === 'bonus_action' ? state.bonus?.turn : getCurrentTurn(state)
    if (!turn || turn.id !== input.data.turn || (input.type === 'night_action' && state.night?.stage !== 'act')) return game
    if (turn.kind !== 'draw' && !isActionComplete(state, turn, { targetIds: input.targetIds ?? [], ...input.data })) return game
  }
  if (input.type === 'bounty_shot') {
    const [targetId] = input.targetIds ?? []
    if (targetId === undefined || !canShootAt(state, targetId, getNamedActor(game, input))) return game
  }
  if (input.type === 'lynch' && !input.data?.tie && isVoteImmune(state, input.targetIds?.[0])) return game
  if (input.type === 'lynch' && input.data) {
    if (input.data.tie && !isInGame(state, 'scapegoat')) return game
    const victimId = getLynchVictimId(state, input.targetIds?.[0], input.data.tie)
    if (input.data.pardon && !canPardon(state, victimId, getNamedActor(game, input))) return game
  }
  if (input.type === 'spirit_reveal' && !canRevealSpirit(state)) return game
  if (input.type === 'spirit_ask' && !canAskSpirit(state, input.targetIds?.[0])) return game
  if (input.type === 'ghost_clue' && (!canGiveClue(state) || input.data.clue === '')) return game
  if (input.type === 'relic_take' && !canTakeRelic(state, input.targetIds?.[0] ?? '')) return game
  if (input.type === 'relic_skip' && !state.relicOffer) return game
  // the night waits for the relic keeper's call
  if (state.relicOffer && NIGHT_STEPS.has(input.type)) return game
  const event: GameEvent = {
    actorIds: [],
    targetIds: [],
    ...input,
    seq: game.events.length + 1,
    round: state.round,
    phase: state.phase,
  }
  const events = [...game.events, event]
  // an online night adds dozens of events at once, so it does not start over for each of them
  return game.online ? withState(game, events, applyEvent(state, event)) : withEvents(game, events)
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
  return withState(game, events, replay(game, events))
}

function withState(game: Game, events: GameEvent[], { status, winner }: GameState): Game {
  return { ...game, events, revision: game.revision + 1, status, winner: winner ?? undefined }
}
