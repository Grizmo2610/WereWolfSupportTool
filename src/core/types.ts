import type { RuleOptions } from './options.ts'
import type { RoleId } from './roles/roleIds.ts'

export type GameMode = 'no-card' | 'with-card'
export type GameStatus = 'active' | 'finished' | 'cancelled'
export type Phase = 'setup' | 'night' | 'day'
export type Winner = 'couple' | 'twin' | 'fool' | 'solo_killer' | 'cult_leader' | 'lone_wolf' | 'silver_wolf' | 'wolf' | 'village' | 'arsonist' | 'hoodlum' | 'nobody'
export type DeathCause =
  | 'wolf' | 'poison' | 'huntress' | 'solo_killer' | 'gambler' | 'vampire' | 'couple' | 'hunter' | 'terrorist' | 'lynch' | 'rust' | 'silver_wolf' | 'bounty' | 'old_age' | 'fire'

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
  // Missing in older games that always offered a password during dealing.
  playerPasswords?: boolean
  // Older saved games replay with their original role-change timing.
  roleChangesAtNight?: true
  // Older saved games replay with their original bite rules and order of role changes.
  delayedBites?: true
  // Older saved games ignore third sides when deciding whether the village or the wolves have won.
  thirdSideRules?: true
  // Older saved games let the village vote for a prince who has shown the card.
  princeVoteImmunity?: true
  // played on every player's own device, with role changes at dawn
  online?: true
}

// saved with the game, so a reload while a player holds the phone never opens the host board
export type Handover =
  | { screen: 'deal'; playerId: string }
  | { screen: 'review' }
  | { screen: 'roles' }
  | { screen: 'new_role'; playerId: string }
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

// the side the trained wolf picks on night 1
export type ChosenSide = 'wolf' | 'village'

// left runs down the seat numbers
export type TamingDirection = 'left' | 'right'

export interface NightActionData {
  turn: TurnId
  save?: string
  poison?: string
  // the alpha wolf turns the target into a wolf instead of killing
  convert?: boolean
  // the ravenous wolf's one extra bite, on top of the pack's targets
  extraBite?: string
  side?: ChosenSide
  // the arsonist lights everyone who was doused instead of dousing someone
  burn?: boolean
  // the way the tamer looks for the nearest wolf
  direction?: TamingDirection
}

export type EventInput = { actorIds?: string[]; targetIds?: string[] } & (
  | { type: 'start_night' }
  | { type: 'assign_role'; data: { roleId: RoleId } }
  | { type: 'night_action'; data: NightActionData }
  | { type: 'skip_action'; data: { turn: TurnId } }
  | { type: 'next_turn' }
  | { type: 'notice_done' }
  | { type: 'bonus_action'; data: { turn: TurnId } }
  | { type: 'bonus_skip'; data: { turn: TurnId } }
  | { type: 'resolve_night' }
  | { type: 'start_discussion' }
  | { type: 'start_vote' }
  // tie: the vote is level, pardon: the mayor saves whoever was about to die
  | { type: 'lynch'; data?: { tie?: boolean; pardon?: boolean } }
  | { type: 'spirit_reveal' }
  | { type: 'spirit_ask'; data: { answer: boolean } }
  | { type: 'ghost_clue'; data: { clue: string } }
  | { type: 'bounty_shot' }
  | { type: 'relic_take' }
  | { type: 'relic_skip' }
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
  previousRoles?: RoleId[]
  life: LifeStatus
  usedAbilities: string[]
  lastGuarded?: { targetId: string; round: number }
  blessed?: boolean
  // blessed by the monk: nothing but fire kills this player at night
  warded?: boolean
  // soaked in petrol until the arsonist next lights it
  doused?: boolean
  inCult?: boolean
  markedTarget?: string
  cloneTarget?: string
  hoodlumTargets?: string[]
  // players already pointed out to this aura seer in the current cycle
  seenAuras?: string[]
  // a fang wolf that has woken up again stays awake
  fangAwake?: boolean
  // the night at whose end a bite wound takes effect; it kills unless doomedAs is set
  doomedRound?: number
  doomedAs?: 'wolf'
  // the night at whose end a rusty blade wound kills
  rustRound?: number
  lastStoodFor?: { targetId: string; round: number }
  // the table has seen this player's card
  revealed?: boolean
}

export interface Death {
  playerId: string
  // the role held at the moment of death, since a swap can still change it afterwards
  roleId: RoleId | null
  cause: DeathCause
}

// arson: douse or burn; direction: left or right; assign: only names the holder; meet: players open their eyes; draw: the app picks the target; side: the holder picks a side
export type TurnKind = 'target' | 'witch' | 'assign' | 'meet' | 'draw' | 'side' | 'arson' | 'direction'

export interface NightTurn {
  id: TurnId
  roles: RoleId[]
  kind: TurnKind
  targetCount: number
  minTargetCount?: number
  oncePerGame?: boolean
  required?: boolean
  // online only: the turn belongs to this holder of the role alone
  actorId?: string
}

export type TurnStage = 'assign' | 'act' | 'done'

export interface TurnAction {
  turn: TurnId
  actorIds: string[]
  targetIds: string[]
  save?: string
  poison?: string
  convert?: boolean
  extraBite?: string
  side?: ChosenSide
  burn?: boolean
  direction?: TamingDirection
}

export interface NightState {
  turns: NightTurn[]
  turnIndex: number
  stage: TurnStage
  actions: Partial<Record<TurnId, TurnAction>>
  // hunters who placed their mark tonight
  newMarks?: string[]
}

export interface DayState {
  step: 'announce' | 'discuss' | 'vote' | 'result'
  announced: Death[]
  muted: string[]
  voteless: string[]
  lynchesLeft: number
  lastLynch: LynchResult | null
  lastShot?: ShotResult
  // the spirit caller's question of the day
  asked?: { targetId: string; answer: boolean }
  // the ghost's hint of the day
  clue?: string
  // online only: two roles changed hands this morning
  swapped?: true
}

// hit: the target was a wolf, so the ammo is kept
export interface ShotResult {
  shooterId: string
  targetId: string
  hit: boolean
}

export interface RelicCandidate {
  fromId: string
  roleId: RoleId
}

// no candidates means a fake call, and playerId is null when nobody alive holds the card
export interface RelicOffer {
  playerId: string | null
  candidates: RelicCandidate[]
}

export interface LynchResult {
  playerId: string | null
  spared: boolean
  pardonedBy?: string
  tie?: boolean
}

export interface RoleNotice {
  playerId: string
  roleId: RoleId
}

export interface GameState {
  setup: GameSetup
  phase: Phase
  round: number
  players: Record<string, PlayerState>
  seatOrder: string[]
  couples: string[][]
  pendingDeaths: Death[]
  // dead players whose role is passed on when the next night starts
  heirsWaiting: string[]
  pendingConversions: string[]
  pendingSwap: string[] | null
  // the wolf the tamer reached, who changes when the next night starts
  pendingTamed: string | null
  drainedId: string | null
  wolvesSickRound: number | null
  doubleLynchRound: number | null
  doubleBiteRound: number | null
  // the round of the last bounty shot
  shotRound: number | null
  // players hanged today with the role they died with
  hanged: RelicCandidate[]
  // the relic keeper's call, which comes before the night turns
  relicOffer: RelicOffer | null
  // new roles the holders have not seen yet
  notices: RoleNotice[]
  bonus: { playerId: string; turn: NightTurn } | null
  night: NightState | null
  day: DayState | null
  winner: Winner | null
  status: GameStatus
}
