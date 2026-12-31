import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import type { Choice, ClientView, Slot, TaskView } from '../../core/online/types.ts'
import { taskName } from './gameLineText.ts'

// one thing to pick on the board; the two potions of the Witch are two turns of one task
export interface Turn {
  key: string
  label: string
  prompt: string
  slots: readonly Slot[]
  selected: readonly string[]
  task?: TaskView
  // undefined: the tap changes nothing
  choose?: (playerId: string) => Choice | null | undefined
}

const NO_CHOICE: Choice = { targetIds: [] }

export function listNightTurns(tasks: readonly TaskView[]): Turn[] {
  return tasks.flatMap((task): Turn[] => (task.kind === 'witch' ? listPotionTurns(task) : [describeTask(task)]))
}

export function describeVote(vote: NonNullable<ClientView['vote']>): Turn {
  const { online_game: text } = uiText
  return {
    key: 'vote', label: text.vote, prompt: text.prompt_vote, slots: vote.slots,
    selected: vote.ballot?.kind === 'player' ? [vote.ballot.targetId] : [],
  }
}

export function describeShot(shot: NonNullable<ClientView['shot']>): Turn {
  const { online_game: text } = uiText
  return { key: 'shot', label: text.shoot, prompt: text.prompt_shoot, slots: shot.slots, selected: [] }
}

export function isIncomplete(task: TaskView): boolean {
  const choice = task.submission?.choice ?? NO_CHOICE
  switch (task.kind) {
    case 'witch':
      return !choice.save && !choice.poison
    case 'side':
      return !choice.side
    case 'direction':
      return !choice.direction
    default:
      return !choice.burn && choice.targetIds.length < task.minTargets
  }
}

function describeTask(task: TaskView): Turn {
  const isPick = task.kind !== 'side' && task.kind !== 'direction'
  return {
    key: task.id, label: taskName(task.id), prompt: getPrompt(task), slots: isPick ? task.slots : [],
    selected: listTargets(task), task, choose: isPick ? (id) => chooseTarget(task, id) : undefined,
  }
}

function listPotionTurns(task: TaskView): Turn[] {
  const { online_game: text } = uiText
  const choice = task.submission?.choice
  const describe = (kind: 'save' | 'poison', slots: readonly Slot[]): Turn => ({
    key: task.id + ':' + kind, label: text[kind], prompt: kind === 'save' ? text.prompt_save : text.prompt_poison, slots, task,
    selected: choice?.[kind] ? [choice[kind]] : [], choose: (id) => choosePotion(task, kind, id),
  })
  return [
    ...(task.can.save ? [describe('save', task.slots)] : []),
    ...(task.can.poison ? [describe('poison', task.poisonSlots ?? task.slots)] : []),
  ]
}

function getPrompt(task: TaskView): string {
  const { online_game: text } = uiText
  const role = taskName(task.id)
  const count = getMaxPicks(task)
  if (task.kind === 'suspect') return text.prompt_suspect
  if (task.kind === 'side') return text.prompt_side
  if (task.kind === 'direction') return format(text.prompt_direction, { role })
  if (task.kind === 'arson') return format(text.prompt_arson, { role })
  if (task.id === 'wolf_pack') return count > 1 ? format(text.prompt_bite_many, { count }) : text.prompt_bite
  if (count > 1 && task.minTargets === count) return format(text.prompt_exact_targets, { role, count })
  return count > 1 ? format(text.prompt_targets, { role, count }) : format(text.prompt_target, { role })
}

function getMaxPicks(task: TaskView): number {
  return task.maxTargets + Number(task.can.extraBite === true)
}

function listTargets(task: TaskView): string[] {
  const choice = task.submission?.choice ?? NO_CHOICE
  return choice.extraBite ? [...choice.targetIds, choice.extraBite] : choice.targetIds
}

function chooseTarget(task: TaskView, id: string): Choice | null | undefined {
  const selected = listTargets(task)
  const maxPicks = getMaxPicks(task)
  const isAdding = !selected.includes(id)
  if (isAdding && maxPicks > 1 && selected.length === maxPicks) return undefined
  const next = isAdding ? [...(maxPicks === 1 ? [] : selected), id] : selected.filter((one) => one !== id)
  if (next.length === 0) return null
  return { targetIds: next.slice(0, task.maxTargets), extraBite: next[task.maxTargets], convert: task.submission?.choice?.convert }
}

function choosePotion(task: TaskView, kind: 'save' | 'poison', id: string): Choice | null {
  const choice = task.submission?.choice ?? NO_CHOICE
  const picked = choice[kind] === id ? undefined : id
  const other = kind === 'save' ? 'poison' : 'save'
  const kept = task.can.bothPotions ? choice[other] : undefined
  return picked || kept ? { targetIds: [], [kind]: picked, [other]: kept } : null
}
