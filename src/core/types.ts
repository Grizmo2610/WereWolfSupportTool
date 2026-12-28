import type { RuleOptions } from './options.ts'
import type { RoleId } from './roles/roleIds.ts'

export type GameMode = 'no-card' | 'with-card'
export type GameStatus = 'active' | 'finished' | 'cancelled'
export type Phase = 'setup' | 'night' | 'day'
export type Winner = 'village' | 'wolf'
export type DeathCause = 'wolf' | 'poison' | 'lynch'

export type RoleCounts = Partial<Record<RoleId, number>>

export interface Player {
  id: string
  name: string
  seat: number
  passHash?: string
  passSalt?: string
}

export interface GameSetup {
  mode: GameMode
  seed: string
  players: Player[]
  roleCounts: RoleCounts
  options: RuleOptions
  discussionSeconds: number
}

// saved with the game, so a reload while a player holds the phone never opens the host board
export type Handover =
  | { screen: 'deal'; playerId: string }
  | { screen: 'review' }
  | { screen: 'roles' }
  | { screen: 'return' }

export interface Game extends GameSetup {
  schemaVersion: number
  id: string
  status: GameStatus
  createdAt: string
  events: GameEvent[]
  // grows with every change, undo included, so storage can tell which copy is newer
  revision: number
  winner?: Winner
  handover?: Handover
  dealt?: boolean
}

export type TurnId = 'wolf_pack' | RoleId

export interface NightActionData {
  turn: TurnId
  save?: string
  poison?: string
}

export type EventInput = { actorIds?: string[]; targetIds?: string[] } & (
  | { type: 'start_night' }
  | { type: 'assign_role'; data: { roleId: RoleId } }
  | { type: 'night_action'; data: NightActionData }
  | { type: 'skip_action'; data: { turn: TurnId } }
  | { type: 'next_turn' }
  | { type: 'resolve_night' }
  | { type: 'start_discussion' }
  | { type: 'start_vote' }
  | { type: 'lynch' }
  | { type: 'reorder_seats'; data: { seatOrder: string[] } }
  | { type: 'end_game' }
  | { type: 'cancel_game' }
)

export type GameEvent = EventInput & {
  seq: number
  round: number
  phase: Phase
  actorIds: string[]
  targetIds: string[]
}

// pending: dead for win checks, but still treated as alive until the next dawn
export type LifeStatus = 'alive' | 'pending' | 'dead'

export interface PlayerState {
  id: string
  name: string
  roleId: RoleId | null
  life: LifeStatus
  usedAbilities: string[]
  lastGuarded?: { targetId: string; round: number }
}

export interface Death {
  playerId: string
  cause: DeathCause
}

export interface NightTurn {
  id: TurnId
  roles: RoleId[]
}

export type TurnStage = 'assign' | 'act' | 'done'

export interface TurnAction {
  turn: TurnId
  actorIds: string[]
  targetIds: string[]
  save?: string
  poison?: string
}

export interface NightState {
  turns: NightTurn[]
  turnIndex: number
  stage: TurnStage
  actions: Partial<Record<TurnId, TurnAction>>
}

export interface DayState {
  step: 'announce' | 'discuss' | 'vote' | 'result'
  announced: Death[]
  lynched: Death[]
}

export interface GameState {
  setup: GameSetup
  phase: Phase
  round: number
  players: Record<string, PlayerState>
  seatOrder: string[]
  night: NightState | null
  day: DayState | null
  winner: Winner | null
  status: GameStatus
}
