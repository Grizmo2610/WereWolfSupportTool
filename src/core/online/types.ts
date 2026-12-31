import type { SetupProblem } from '../setup.ts'
import type { RuleOptions } from '../options.ts'
import type { RoleId } from '../roles/roleIds.ts'
import type { TurnResult } from '../night.ts'
import type { ChosenSide, EventInput, Game, RelicCandidate, RoleCounts, TamingDirection, TurnId, Winner } from '../types.ts'

export type PlayerId = string

export type OnlinePhase =
  | 'reveal' | 'night' | 'resolving' | 'dawn' | 'discussion' | 'vote' | 'mayor' | 'vote_result' | 'end' | 'paused' | 'error'

export type ChannelId = 'public' | 'pack' | 'dead' | `private:${string}` | `role:${string}`

export type Viewer = { kind: 'player'; id: PlayerId } | { kind: 'spectator' }

export interface OnlineSettings {
  revealSeconds: number
  firstNightSeconds: number
  nightSeconds: number
  discussionSeconds: number
  voteSeconds: number
  endNightEarly: boolean
  openVoteAutomatically: boolean
  announceSwap: boolean
}

// bonus: the one turn of a first-night role received later; it belongs to one player and is never shared
export type TaskId = 'suspect' | TurnId | `bonus:${RoleId}`

export interface Choice {
  targetIds: PlayerId[]
  save?: PlayerId
  poison?: PlayerId
  convert?: boolean
  extraBite?: PlayerId
  side?: ChosenSide
  burn?: boolean
  direction?: TamingDirection
}

// a null choice means skipped; an unlocked one still counts when the time is up
export interface Submission {
  task: TaskId
  choice: Choice | null
  locked: boolean
}

export type Ballot = { kind: 'player'; targetId: PlayerId } | { kind: 'skip' }

// from and to are line orders; grantedAt is the order at which the right was given
export interface ReadRange {
  from: number
  to: number | null
  grantedAt: number
}

export interface Membership extends ReadRange {
  playerId: PlayerId
  channel: ChannelId
  // the reader may go back to the start of the game
  whole: boolean
}

export interface Bond {
  kind: 'couple' | 'twin' | 'grandmother'
  ids: PlayerId[]
}

export interface Clock {
  deadline: number | null
  cutoff: number | null
  // the first moment at which a finished night may close
  earliestEnd?: number
  // the end of the vote before it was brought forward
  fullDeadline?: number
}

export type PauseReason = 'host' | 'away' | 'idle'

export interface PausedFrom {
  phase: OnlinePhase
  remainingMs: number | null
  pausedAt: number
  clock: Clock
}

export type Verdict = { kind: 'void' } | { kind: 'tie' } | { kind: 'player'; targetId: PlayerId }

export interface ShownCard {
  playerId: PlayerId
  roleId: RoleId
  round: number
}

// the input that closed a step, and when it came, so that the retry gives the same result
export interface SaveRetry {
  phase: OnlinePhase
  stepId: string
  input: RetriedInput
  receivedAt: number
  attempt: number
  // null: waits for the host
  nextAt: number | null
}

export type RetriedInput = Exclude<OnlineInput, { type: 'save_failed' }>

export interface OnlineGame extends Clock {
  gameId: string
  stepId: string
  stepCount: number
  // the night's step id, still good until the cutoff of the step that follows it
  graceStepId?: string
  // everyone had settled their night before its time was up
  closedEarly?: true
  game: Game
  phase: OnlinePhase
  pausedFrom?: PausedFrom
  saveRetry?: SaveRetry
  settings: OnlineSettings
  submissions: Record<PlayerId, Submission[]>
  ballots: Record<PlayerId, Ballot>
  idleRounds: number
  roundHadInput: boolean
  // players who still have to play the one turn of their new role
  owedTurns: PlayerId[]
  // results already given out tonight, and couples already told
  answeredTurns: TurnId[]
  pairs: { cupidId: PlayerId; ids: PlayerId[] }[]
  verdict?: Verdict
  pardonBy?: PlayerId
  pardonTried: PlayerId[]
  relicChoice?: { playerId: PlayerId; fromId: PlayerId | null }
  // the last round in which a player who is secretly dead fired without any effect
  emptyShots: Record<PlayerId, number>
  // what the holder of the role may see, kept by role
  landed: { recruited: PlayerId[]; doused: PlayerId[] }
  // what each player chose for a lasting mark, which may since have moved elsewhere in the rules
  marks: Record<PlayerId, { roleId: RoleId; targetIds: PlayerId[] }>
  bonds: Bond[]
  toldRoles: Record<PlayerId, RoleId>
  shownCards: ShownCard[]
  memberships: Membership[]
  lineCount: number
  // writers hidden behind the spirit caller's label, by line order
  maskedAuthors: Record<number, PlayerId>
  offlineIds: PlayerId[]
  awaySince: number | null
}

export interface DeadPlayer {
  playerId: PlayerId
  // only when the game shows roles on death
  roleId?: RoleId
}

export interface CastVote {
  voterId: PlayerId
  vote: 'player' | 'skip' | 'absent'
  targetId?: PlayerId
}

export type LineBody =
  // no author: a living spirit caller
  | { kind: 'chat'; authorId: PlayerId | null; text: string }
  | { kind: 'ghost'; playerId: PlayerId }
  | { kind: 'dawn'; round: number; dead: DeadPlayer[] }
  | { kind: 'silenced'; mutedIds: PlayerId[]; votelessIds: PlayerId[] }
  | { kind: 'roles_swapped' }
  | { kind: 'two_lynches' }
  | ({ kind: 'shot' } & DeadPlayer)
  | { kind: 'ballots'; votes: CastVote[]; voterCount: number; castCount: number; neededCount: number; valid: boolean }
  // scapegoat_died: a level vote fell on the scapegoat
  | ({ kind: 'lynched' | 'scapegoat_died' } & DeadPlayer)
  | { kind: 'pardoned'; playerId: PlayerId }
  | { kind: 'prince_shown'; playerId: PlayerId }
  | { kind: 'tie' }
  | { kind: 'nobody_lynched' }
  | { kind: 'paused'; reason: PauseReason }
  | { kind: 'resumed' }
  | { kind: 'winner'; winner: Winner }
  | { kind: 'cancelled' }
  | { kind: 'joined' | 'left'; playerIds: PlayerId[] }
  | { kind: 'pack_target'; targetIds: PlayerId[]; convert: boolean }
  | { kind: 'pack_sick' }
  | { kind: 'double_bite' }
  | { kind: 'shared_choice'; turn: TurnId; choice: Choice | null }
  | { kind: 'choice'; round: number; task: TaskId; choice: Choice | null; auto?: true }
  | { kind: 'result'; round: number; turn: TurnId; targetIds: PlayerId[]; result: TurnResult }
  | { kind: 'gamble'; round: number; targetId: PlayerId; right: boolean }
  | { kind: 'landed'; round: number; turn: 'cult_leader' | 'arsonist'; targetId: PlayerId; success: boolean }
  | { kind: 'bond'; bond: Bond['kind']; playerId: PlayerId }
  | { kind: 'new_role'; roleId: RoleId }
  | { kind: 'vote_removed'; playerId: PlayerId }
  // all the shooter hears, whether or not the shot had any effect
  | { kind: 'shot_fired'; targetId: PlayerId }

// order counts every line of the game, so it must never reach a device
export interface ChannelLine {
  order: number
  channel: ChannelId
  body: LineBody
}

export type PlayerAction =
  | { type: 'submit'; task: TaskId; choice: Choice | null; locked: boolean }
  | { type: 'vote'; ballot: Ballot }
  | { type: 'shoot'; targetId: PlayerId }
  | { type: 'pardon' }
  | { type: 'relic'; fromId: PlayerId | null }
  | { type: 'chat'; channel: ChannelId; text: string }

export type GameHostCommand = 'add_time' | 'open_vote' | 'pause' | 'resume' | 'cancel' | 'retry_save'

export type OnlineInput =
  | { type: 'tick' }
  | { type: 'player'; playerId: PlayerId; gameId: string; stepId: string; action: PlayerAction }
  | { type: 'host'; gameId: string; stepId: string; command: GameHostCommand }
  // every player of the game who is connected right now
  | { type: 'presence'; onlineIds: PlayerId[] }
  // the result of the step that just closed could not be stored; given to the state from before it.
  // failed: what closed the step and when it was received; missing means a tick at this very moment
  | { type: 'save_failed'; failed?: { input: RetriedInput; now: number } }

export type OnlineReject = 'stale_game' | 'stale_step' | 'too_late' | 'not_allowed' | 'not_available' | 'invalid' | 'locked'

export interface StepResult {
  state: OnlineGame
  lines: ChannelLine[]
  reject?: OnlineReject
  // the result a player gets at once, to be stored with the reply
  answer?: LineBody
  // rule events that core refused and that were replaced by a harmless one
  problems: EventInput['type'][]
}

export interface OnlinePlayer {
  id: PlayerId
  name: string
  seat: number
}

export interface OnlineSetup {
  gameId: string
  seed: string
  players: OnlinePlayer[]
  roleCounts: RoleCounts
  options?: Partial<RuleOptions>
  settings?: Partial<OnlineSettings>
}

export type CreateProblem = SetupProblem | 'role_not_ready'

export type LockReason =
  | 'dead' | 'self' | 'guarded_last_night' | 'stood_last_night' | 'no_three' | 'wolf_teammate' | 'in_cult' | 'doused' | 'prince_shown'

export interface Slot {
  playerId: PlayerId
  lock?: LockReason
}

export interface TaskView {
  id: TaskId
  kind: 'suspect' | 'target' | 'witch' | 'side' | 'arson' | 'direction'
  minTargets: number
  maxTargets: number
  // skipping is refused
  required: boolean
  // locking is final
  lockIsFinal: boolean
  slots: Slot[]
  // buttons of the task that this player may use now
  can: { convert?: true; extraBite?: true; save?: true; poison?: true; bothPotions?: true }
  // slots of the poison, where they differ from the save
  poisonSlots?: Slot[]
  submission: { choice: Choice | null; locked: boolean } | null
}

export interface PlayerView {
  id: PlayerId
  seat: number
  dead: boolean
  muted: boolean
  voteless: boolean
  card?: { roleId: RoleId; round: number }
}

export interface OwnView {
  playerId: PlayerId
  roleId: RoleId
  usedAbilities: string[]
  bonds: Bond[]
  recruitedIds?: PlayerId[]
  dousedIds?: PlayerId[]
  markedIds?: PlayerId[]
}

export interface GroupChoice {
  playerId: PlayerId
  choice: Choice | null
  chosen: boolean
}

export interface EndView {
  winner: Winner | null
  alsoWinnerIds: PlayerId[]
  roles: { playerId: PlayerId; roleId: RoleId; previousRoles: RoleId[] }[]
  // everything, seed and causes of death included, so a device can build the full log with core
  game: Game
}

export interface ClientView {
  gameId: string
  stepId: string
  phase: OnlinePhase
  pausedFrom: { phase: OnlinePhase; remainingMs: number | null } | null
  round: number
  deadline: number | null
  settings: OnlineSettings
  options: RuleOptions
  roleCounts: RoleCounts
  players: PlayerView[]
  you: OwnView | null
  tasks: TaskView[]
  pack: { memberIds: PlayerId[]; votes: { playerId: PlayerId; targetIds: PlayerId[] }[] } | null
  sharedRole: { roleId: RoleId; memberIds: PlayerId[]; choices: GroupChoice[] } | null
  lynchesLeft: number | null
  vote: { canVote: boolean; slots: Slot[]; ballot: Ballot | null } | null
  shot: { canShoot: boolean; slots: Slot[] } | null
  // candidateId null: nobody would die; missing: this viewer is not told
  mayor: { candidateId?: PlayerId | null; canPardon: boolean; pardoned: boolean } | null
  relic: { candidates: RelicCandidate[]; choice: PlayerId | null | undefined } | null
  readable: ChannelId[]
  writable: ChannelId[]
  end: EndView | null
}
