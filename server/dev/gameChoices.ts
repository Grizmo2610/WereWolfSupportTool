import type { Choice, ClientView, PlayerAction, Slot, TaskView } from '../../src/core/online/types.ts'

export type GameAction = Exclude<PlayerAction, { type: 'chat' }>
type Random = (purpose: string) => number

function eligible(slots: readonly Slot[]) {
  return slots.filter(({ lock }) => lock === undefined).map(({ playerId }) => playerId)
}

function chooseTarget(slots: readonly Slot[], fraction: number): string | undefined {
  const ids = eligible(slots)
  return ids[Math.floor(fraction * ids.length)]
}

function chooseNight(task: TaskView, random: Random): Choice | null {
  if (!task.required && random('skip') < 0.15) return null
  if (task.kind === 'side') return { targetIds: [], side: random('side') < 0.5 ? 'wolf' : 'village' }
  if (task.kind === 'direction') return { targetIds: [], direction: random('direction') < 0.5 ? 'left' : 'right' }
  if (task.kind === 'witch') {
    const poison = task.can.poison && chooseTarget(task.poisonSlots ?? task.slots, random('poison'))
    const save = task.can.save && chooseTarget(task.slots, random('save'))
    if (poison && (!save || random('potion') < 0.5)) return { targetIds: [], poison }
    return save ? { targetIds: [], save } : null
  }
  if (task.kind === 'arson' && random('burn') < 0.35) return { targetIds: [], burn: true }
  const ids = eligible(task.slots)
  if (ids.length < task.minTargets) return null
  const first = Math.floor(random('target') * ids.length)
  const rotated = [...ids.slice(first), ...ids.slice(0, first)]
  const targetIds = rotated.slice(0, task.maxTargets)
  const extraBite = task.can.extraBite && random('extra') < 0.5 ? rotated[task.maxTargets] : undefined
  return { targetIds, extraBite, convert: task.can.convert && random('convert') < 0.45 }
}

export function chooseGameActions(view: ClientView, random: Random, sharedVote: number): GameAction[] {
  if (!view.you) return []
  switch (view.phase) {
    case 'night':
      return view.tasks.filter((task) => !task.submission?.locked).map((task) => ({
        type: 'submit', task: task.id, choice: chooseNight(task, (purpose) => random(task.id + ':' + purpose)), locked: true,
      }))
    case 'discussion': {
      const targetId = view.shot?.canShoot && random('shoot') < 0.5 ? chooseTarget(view.shot.slots, random('target')) : undefined
      return targetId ? [{ type: 'shoot', targetId }] : []
    }
    case 'vote': {
      if (!view.vote?.canVote || view.vote.ballot) return []
      const targetId = chooseTarget(view.vote.slots, random('vote-kind') < 0.75 ? sharedVote : random('vote'))
      return [{ type: 'vote', ballot: targetId ? { kind: 'player', targetId } : { kind: 'skip' } }]
    }
    case 'mayor':
      return view.mayor?.canPardon && view.mayor.candidateId && random('pardon') < 0.5 ? [{ type: 'pardon' }] : []
    case 'vote_result':
      return view.relic ? [{ type: 'relic', fromId: view.relic.candidates[0]?.fromId ?? null }] : []
    default:
      return []
  }
}
