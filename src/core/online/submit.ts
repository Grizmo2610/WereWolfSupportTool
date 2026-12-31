import { getActors, getTurnResult, isActionComplete } from '../night.ts'
import { getPlayer } from '../players.ts'
import type { NightTurn, TurnId } from '../types.ts'
import { syncMemberships } from './channels.ts'
import { change, tell, type Run } from './run.ts'
import { getChoiceKey } from './tally.ts'
import { areResultsLate, canSkip, checkChoice, findSubmission, isFinal, listTasks, type Task } from './tasks.ts'
import type { Choice, LineBody, OnlineReject, PlayerAction, PlayerId, Submission } from './types.ts'

export function submitChoice(run: Run, playerId: PlayerId, action: Extract<PlayerAction, { type: 'submit' }>): OnlineReject | undefined {
  const { state, core } = run
  const task = listTasks(state, core, playerId).find(({ id }) => id === action.task)
  if (!task) return 'not_allowed'
  if (isFinal(task) && findSubmission(state, playerId, task.id)?.locked) return 'locked'
  const choice = action.choice && checkChoice(state, core, playerId, task, action.choice, action.locked)
  if (choice === undefined) return 'invalid'
  if (choice === null && action.locked && !canSkip(state, core, playerId, task)) return 'invalid'
  setSubmission(run, playerId, { task: task.id, choice, locked: action.locked })
  if (action.locked && choice) applyAtOnce(run, playerId, task, choice)
  return undefined
}

function setSubmission(run: Run, playerId: PlayerId, submission: Submission) {
  const others = (run.state.submissions[playerId] ?? []).filter(({ task }) => task !== submission.task)
  const isEmpty = submission.choice === null && !submission.locked
  change(run, { submissions: { ...run.state.submissions, [playerId]: isEmpty ? others : [...others, submission] } })
}

function applyAtOnce(run: Run, playerId: PlayerId, { turn }: Task, choice: Choice) {
  if (!turn) return
  if (turn.id === 'cupid') pairLovers(run, playerId, choice.targetIds)
  else if (turn.id === 'trained_wolf') joinPack(run, playerId, choice)
  else if (!areResultsLate(run.core)) answerTurn(run, playerId, turn, choice)
}

// true when the two are a couple from now on; otherwise nobody is told, the Cupid included
export function pairLovers(run: Run, cupidId: PlayerId, ids: readonly PlayerId[]): boolean {
  const { state, core } = run
  const taken = [...core.couples, ...state.pairs.map((pair) => pair.ids)].flat()
  const [first, second] = ids
  if (first === undefined || second === undefined || getPlayer(core, cupidId).life !== 'alive') return false
  if (ids.some((id) => taken.includes(id) || getPlayer(core, id).life === 'dead')) return false
  change(run, {
    pairs: [...state.pairs, { cupidId, ids: [first, second] }],
    bonds: [...state.bonds, { kind: 'couple', ids: [first, second] }],
  })
  tell(run, first, { kind: 'bond', bond: 'couple', playerId: second })
  tell(run, second, { kind: 'bond', bond: 'couple', playerId: first })
  return true
}

function joinPack(run: Run, playerId: PlayerId, { side }: Choice) {
  if (side !== 'wolf') return
  syncMemberships(run)
  dropPackVotes(run, playerId)
}

// the pack may no longer bite its new member, so those who chose them choose again
function dropPackVotes(run: Run, joinedId: PlayerId) {
  for (const [wolfId, submissions] of Object.entries(run.state.submissions)) {
    const choice = submissions.find(({ task }) => task === 'wolf_pack')?.choice
    if (!choice || (choice.extraBite !== joinedId && !choice.targetIds.includes(joinedId))) continue
    const { extraBite, ...others } = choice
    const targetIds = choice.targetIds.filter((id) => id !== joinedId)
    const kept = { ...others, targetIds, ...(extraBite !== undefined && extraBite !== joinedId && { extraBite }) }
    const isEmpty = targetIds.length === 0 && kept.extraBite === undefined && !kept.convert
    setSubmission(run, wolfId, { task: 'wolf_pack', choice: isEmpty ? null : kept, locked: false })
    tell(run, wolfId, { kind: 'vote_removed', playerId: joinedId })
  }
}

// a shared turn is answered once all its holders have settled on the same thing
function answerTurn(run: Run, playerId: PlayerId, turn: NightTurn, choice: Choice) {
  const { state, core } = run
  const actorIds = getActors(core, turn).map(({ id }) => id)
  const key = getChoiceKey(choice)
  const isAgreed = actorIds.every((id) => {
    const submission = findSubmission(state, id, turn.id)
    return submission?.locked && submission.choice && getChoiceKey(submission.choice) === key
  })
  if (!isAgreed || !isActionComplete(core, turn, choice)) return
  const line = describeResult(run, turn.id, choice.targetIds)
  if (!line) return
  change(run, { answeredTurns: [...state.answeredTurns, turn.id] })
  actorIds.forEach((id) => tell(run, id, line))
  if (actorIds.includes(playerId)) run.answer = line
}

export function describeResult({ core }: Run, turn: TurnId, targetIds: readonly PlayerId[]): LineBody | undefined {
  const result = getTurnResult(core, turn, targetIds)
  return result && { kind: 'result', round: core.round, turn, targetIds: [...targetIds], result }
}
