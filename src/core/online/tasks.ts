import { countInDeck, getBonusTurn } from '../turns.ts'
import {
  ALPHA_CONVERT, canUsePotion, getActors, getTrailGroup, isPackSick, POTION_POISON, POTION_SAVE, RAVENOUS_BITE,
} from '../night.ts'
import { getPlayer, isInPlay, listPlayers } from '../players.ts'
import type { GameState, NightTurn, PlayerState, TurnId } from '../types.ts'
import { hasJoinedPackTonight, isInPack } from './channels.ts'
import type { Choice, LockReason, OnlineGame, PlayerId, Slot, Submission, TaskId, TaskView } from './types.ts'

export interface Task {
  id: TaskId
  // missing for the question everyone without a turn answers
  turn?: NightTurn
}

const SUSPECT: Task = { id: 'suspect' }

// what these turns lead to is known at once, or would be, so the choice cannot be taken back
const FINAL_TURN_IDS: ReadonlySet<TurnId> = new Set<TurnId>([
  'seer', 'mystic_seer', 'wolf_seer', 'clairvoyant', 'detective', 'trail_reader', 'cupid', 'trained_wolf',
])
const NOT_OWN_TURN_IDS: ReadonlySet<TaskId> = new Set<TaskId>([
  'seer', 'mystic_seer', 'wolf_seer', 'stand_in', 'silver_wolf', 'clone', 'hunter', 'huntress', 'solo_killer', 'cult_leader',
  'saboteur', 'hoodlum', 'arsonist',
])

// results wait for the end of night 1 while a trained wolf may still pick a side
export function areResultsLate(core: GameState): boolean {
  return core.round === 1 && countInDeck(core, 'trained_wolf') > 0
}

export function isFinal({ turn }: Task): boolean {
  return turn !== undefined && FINAL_TURN_IDS.has(turn.id)
}

export function listTasks(state: OnlineGame, core: GameState, playerId: PlayerId): Task[] {
  const player = core.players[playerId]
  if (!core.night || !player || !isInPlay(player)) return []
  const bonus = state.owedTurns.includes(playerId) && player.roleId !== null ? getBonusTurn(player.roleId) : undefined
  const tasks: Task[] = [
    ...(bonus && player.roleId !== null ? [{ id: `bonus:${player.roleId}` as const, turn: { ...bonus, actorId: playerId } }] : []),
    ...core.night.turns.filter((turn) => isChooser(state, core, turn, player)).map((turn) => ({ id: turn.id, turn })),
  ]
  return tasks.length > 0 ? tasks : [SUSPECT]
}

function isChooser(state: OnlineGame, core: GameState, turn: NightTurn, player: PlayerState): boolean {
  if (turn.kind === 'draw' || turn.kind === 'meet' || turn.kind === 'assign' || isPackSick(core, turn)) return false
  if (turn.id === 'wolf_pack' && hasJoinedPackTonight(state, player)) return true
  return getActors(core, turn).some(({ id }) => id === player.id)
}

export function findSubmission(state: OnlineGame, playerId: PlayerId, taskId: TaskId): Submission | undefined {
  return state.submissions[playerId]?.find(({ task }) => task === taskId)
}

// everyone still at the table has settled everything, whatever their role is
export function isNightDone(state: OnlineGame, core: GameState): boolean {
  return listPlayers(core).every(({ id }) =>
    listTasks(state, core, id).every((task) => findSubmission(state, id, task.id)?.locked))
}

export function listSlots(state: OnlineGame, core: GameState, playerId: PlayerId, task: Task, isPoison = false): Slot[] {
  return listPlayers(core).map(({ id }) => {
    const lock = getLock(state, core, playerId, task, id, isPoison)
    return { playerId: id, ...(lock && { lock }) }
  })
}

// only reasons this player already knows; core drops the other impossible choices without a word
function getLock(
  state: OnlineGame, core: GameState, playerId: PlayerId, { id: taskId, turn }: Task, targetId: PlayerId, isPoison: boolean,
): LockReason | undefined {
  const own = getPlayer(core, playerId)
  const target = getPlayer(core, targetId)
  if (!isInPlay(target)) return 'dead'
  const isOwn = playerId === targetId
  if (!turn) return isOwn ? 'self' : undefined
  if (isOwn && (NOT_OWN_TURN_IDS.has(turn.id) || isPoison)) return 'self'
  if (isOwn && turn.id === 'guard' && !core.setup.options.guard_self) return 'self'
  // the player took part in last night's choice, or read it in the channel of the role
  if (taskId === 'guard' && isLastNight(core, own.lastGuarded, targetId)) return 'guarded_last_night'
  if (taskId === 'stand_in' && isLastNight(core, own.lastStoodFor, targetId)) return 'stood_last_night'
  if (taskId === 'trail_reader' && getTrailGroup(core, targetId).length < 3) return 'no_three'
  if (taskId === 'wolf_pack' && isInPack(state, core, target)) return 'wolf_teammate'
  if (taskId === 'cult_leader' && state.landed.recruited.includes(targetId)) return 'in_cult'
  if (taskId === 'arsonist' && state.landed.doused.includes(targetId)) return 'doused'
  return undefined
}

function isLastNight(core: GameState, choice: PlayerState['lastGuarded'], targetId: PlayerId): boolean {
  return choice?.targetId === targetId && choice.round === core.round - 1
}

export function canSkip(state: OnlineGame, core: GameState, playerId: PlayerId, task: Task): boolean {
  if (!task.turn?.required) return true
  if (task.turn.kind === 'side') return false
  const open = listSlots(state, core, playerId, task).filter(({ lock }) => !lock)
  return open.length < task.turn.targetCount
}

export function describeTask(state: OnlineGame, core: GameState, playerId: PlayerId, task: Task): TaskView {
  const { turn } = task
  const submission = findSubmission(state, playerId, task.id)
  const isPicking = !turn || turn.kind === 'target' || turn.kind === 'arson'
  return {
    id: task.id,
    kind: turn ? turn.kind as TaskView['kind'] : 'suspect',
    minTargets: isPicking ? turn?.minTargetCount ?? turn?.targetCount ?? 1 : 0,
    maxTargets: isPicking ? turn?.targetCount ?? 1 : 0,
    required: !canSkip(state, core, playerId, task),
    lockIsFinal: isFinal(task),
    slots: isPicking || turn?.kind === 'witch' ? listSlots(state, core, playerId, task) : [],
    ...(turn?.kind === 'witch' && { poisonSlots: listSlots(state, core, playerId, task, true) }),
    can: listPowers(core, playerId, task),
    submission: submission ? { choice: submission.choice, locked: submission.locked } : null,
  }
}

export function listPowers(core: GameState, playerId: PlayerId, { turn }: Task): TaskView['can'] {
  const player = getPlayer(core, playerId)
  if (turn?.kind === 'witch') {
    const save = canUsePotion(player, POTION_SAVE)
    const poison = canUsePotion(player, POTION_POISON)
    const both = save && poison && core.setup.options.witch_two_potions
    return { ...(save && { save }), ...(poison && { poison }), ...(both && { bothPotions: true }) }
  }
  if (turn?.id !== 'wolf_pack') return {}
  const convert = player.roleId === 'alpha_wolf' && !player.usedAbilities.includes(ALPHA_CONVERT)
  const extraBite = player.roleId === 'ravenous_wolf' && !player.usedAbilities.includes(RAVENOUS_BITE)
  return { ...(convert && { convert }), ...(extraBite && { extraBite }) }
}

// a copy with nothing but the fields this task knows, or nothing when it cannot stand
export function checkChoice(
  state: OnlineGame, core: GameState, playerId: PlayerId, task: Task, choice: Choice, isLocked: boolean,
): Choice | undefined {
  const kind = task.turn?.kind ?? 'target'
  if (kind === 'side') return choice.side === 'wolf' || choice.side === 'village' ? { targetIds: [], side: choice.side } : undefined
  if (kind === 'direction') {
    return choice.direction === 'left' || choice.direction === 'right' ? { targetIds: [], direction: choice.direction } : undefined
  }
  if (kind === 'witch') return checkPotions(state, core, playerId, task, choice)
  if (kind === 'arson' && choice.burn === true) return { targetIds: [], burn: true }
  return checkTargets(state, core, playerId, task, choice, isLocked)
}

function checkPotions(state: OnlineGame, core: GameState, playerId: PlayerId, task: Task, { save, poison }: Choice): Choice | undefined {
  const can = listPowers(core, playerId, task)
  if (save === undefined && poison === undefined) return undefined
  if (save !== undefined && poison !== undefined && !can.bothPotions) return undefined
  if (save !== undefined && !(can.save && isOpen(listSlots(state, core, playerId, task), save))) return undefined
  if (poison !== undefined && !(can.poison && isOpen(listSlots(state, core, playerId, task, true), poison))) return undefined
  return { targetIds: [], ...(save !== undefined && { save }), ...(poison !== undefined && { poison }) }
}

function checkTargets(
  state: OnlineGame, core: GameState, playerId: PlayerId, task: Task, choice: Choice, isLocked: boolean,
): Choice | undefined {
  const { targetIds, extraBite } = choice
  const slots = listSlots(state, core, playerId, task)
  const can = listPowers(core, playerId, task)
  const max = task.turn?.targetCount ?? 1
  if (targetIds.length > max || new Set(targetIds).size !== targetIds.length || !targetIds.every((id) => isOpen(slots, id))) return undefined
  if (extraBite !== undefined && !(can.extraBite && isOpen(slots, extraBite))) return undefined
  if (choice.convert && !can.convert) return undefined
  const hasPower = extraBite !== undefined || choice.convert === true
  if (isLocked && targetIds.length < (task.turn?.minTargetCount ?? max) && !(hasPower && targetIds.length === 0)) return undefined
  return { targetIds: [...targetIds], ...(extraBite !== undefined && { extraBite }), ...(choice.convert && { convert: true }) }
}

function isOpen(slots: readonly Slot[], playerId: PlayerId): boolean {
  return slots.some((slot) => slot.playerId === playerId && !slot.lock)
}
