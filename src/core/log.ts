import { getUndoEvent } from './game.ts'
import { getCurrentTurn, getSeerResult, type SeerResult } from './night.ts'
import { getPlayer } from './players.ts'
import { applyEvent, createInitialState, replay } from './reducer.ts'
import type { RoleId } from './roles/roleIds.ts'
import type { Death, DeathCause, Game, GameEvent, GameState, TurnId, Winner } from './types.ts'

export type LogLine =
  | { kind: 'start_night'; round: number }
  | { kind: 'resolve_night'; round: number }
  | { kind: 'assign'; roleId: RoleId; names: string[] }
  | { kind: 'target'; turn: TurnId; name: string; result?: SeerResult }
  | { kind: 'hidden_target'; turn: TurnId }
  | { kind: 'witch'; saved?: string; poisoned?: string }
  | { kind: 'skip'; turn: TurnId }
  | { kind: 'deaths'; deaths: { name: string; cause: DeathCause }[] }
  | { kind: 'start_discussion' }
  | { kind: 'start_vote' }
  | { kind: 'lynch'; name?: string }
  | { kind: 'reorder_seats' }
  | { kind: 'winner'; winner: Winner }
  | { kind: 'cancelled' }

export interface LogSection {
  phase: GameState['phase']
  round: number
  lines: LogLine[]
}

const HIDDEN_KINDS: ReadonlySet<LogLine['kind']> = new Set<LogLine['kind']>(['start_night', 'start_discussion', 'start_vote'])

export function buildLog(game: Game): LogSection[] {
  const sections: LogSection[] = []
  let state = createInitialState(game)
  for (const event of game.events) {
    const before = state
    state = applyEvent(before, event)
    const line = describeEvent(before, event)
    if (!line || HIDDEN_KINDS.has(line.kind)) continue
    const lines = event.type === 'end_game' || !state.winner || before.winner ? [line] : [line, describeWinner(state.winner)]
    addLines(sections, event, lines)
  }
  return sections
}

function describeWinner(winner: Winner): LogLine {
  return { kind: 'winner', winner }
}

function addLines(sections: LogSection[], event: GameEvent, lines: LogLine[]) {
  const last = sections.at(-1)
  if (last && last.phase === event.phase && last.round === event.round) last.lines.push(...lines)
  else sections.push({ phase: event.phase, round: event.round, lines })
}

export function describeEvent(before: GameState, event: GameEvent): LogLine | null {
  const nameOf = (id: string) => getPlayer(before, id).name
  const [targetId] = event.targetIds
  switch (event.type) {
    case 'start_night':
      return { kind: 'start_night', round: before.round + 1 }
    case 'assign_role':
      return { kind: 'assign', roleId: event.data.roleId, names: event.targetIds.map(nameOf) }
    case 'night_action':
      return describeAction(before, event, nameOf)
    case 'skip_action':
      return { kind: 'skip', turn: event.data.turn }
    case 'resolve_night':
      return { kind: 'deaths', deaths: describeDeaths(applyEvent(before, event).day?.announced ?? [], nameOf) }
    case 'lynch':
      return { kind: 'lynch', name: targetId === undefined ? undefined : nameOf(targetId) }
    case 'start_discussion':
    case 'start_vote':
    case 'reorder_seats':
      return { kind: event.type }
    case 'cancel_game':
      return { kind: 'cancelled' }
    case 'next_turn':
    case 'end_game':
      return null
  }
}

function describeAction(
  before: GameState,
  { data, targetIds }: Extract<GameEvent, { type: 'night_action' }>,
  nameOf: (id: string) => string,
): LogLine {
  if (data.turn === 'witch') {
    return { kind: 'witch', saved: data.save && nameOf(data.save), poisoned: data.poison && nameOf(data.poison) }
  }
  const targetId = targetIds[0] ?? ''
  const result = data.turn === 'seer' ? getSeerResult(before, targetId) : undefined
  return { kind: 'target', turn: data.turn, name: nameOf(targetId), result }
}

function describeDeaths(deaths: Death[], nameOf: (id: string) => string) {
  return deaths.map(({ playerId, cause }) => ({ name: nameOf(playerId), cause }))
}

export function describeUndo(game: Game): LogLine | null {
  const event = getUndoEvent(game)
  if (event?.type === 'resolve_night') return { kind: event.type, round: event.round }
  if (event?.type === 'night_action' && isVictimHidden(game)) return { kind: 'hidden_target', turn: event.data.turn }
  return event ? describeEvent(replay(game, game.events.slice(0, event.seq - 1)), event) : null
}

function isVictimHidden(game: Game): boolean {
  const state = replay(game, game.events)
  return getCurrentTurn(state)?.id === 'witch' && state.night?.stage !== 'done' && !game.options.witch_sees_victim
}
