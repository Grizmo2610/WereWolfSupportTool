import { getActors, getCurrentTurn, isActionComplete } from '../night.ts'
import { getPlayer, listPlayers } from '../players.ts'
import { isGamblerRight } from '../resolver.ts'
import { getStandIn, redirectAim } from '../standIn.ts'
import { getBonusTurn } from '../turns.ts'
import type { NightTurn, TurnId } from '../types.ts'
import { listSharers } from './channels.ts'
import { rememberRole } from './roleNews.ts'
import { change, say, send, type Run } from './run.ts'
import { describeResult, pairLovers } from './submit.ts'
import { drawChoice, tallyPack, tallyShared } from './tally.ts'
import { areResultsLate, checkChoice, findSubmission, listTasks, type Task } from './tasks.ts'
import type { Choice, LineBody, PlayerId, TaskId } from './types.ts'

// what the night has to tell each player once every choice is in
export interface NightNews {
  tasks: { playerId: PlayerId; task: Task }[]
  drawn: { playerId: PlayerId; taskId: TaskId; choice: Choice }[]
  results: { playerIds: PlayerId[]; line: LineBody }[]
}

const LASTING_TURN_IDS: ReadonlySet<TurnId> = new Set<TurnId>(['hunter', 'clone', 'hoodlum'])

export function playNight(run: Run): NightNews {
  const tasks = listPlayers(run.core).flatMap(({ id }) => listTasks(run.state, run.core, id).map((task) => ({ playerId: id, task })))
  const news: NightNews = { tasks, drawn: [], results: [] }
  dropUnfinished(run, news)
  playOwedTurns(run, news)
  for (let turn = getCurrentTurn(run.core); turn; turn = getCurrentTurn(run.core)) {
    if (run.core.night?.stage === 'act') playTurn(run, news, turn)
    send(run, { type: 'next_turn' })
  }
  noteGamble(run, news)
  return news
}

// one name where two are needed says nothing
function dropUnfinished(run: Run, { tasks }: NightNews) {
  const submissions = Object.fromEntries(tasks.map(({ playerId }) => [playerId, tasks.flatMap((entry) => {
    const submission = entry.playerId === playerId ? findSubmission(run.state, playerId, entry.task.id) : undefined
    if (!submission) return []
    const choice = submission.choice && (submission.locked
      ? submission.choice
      : checkChoice(run.state, run.core, playerId, entry.task, submission.choice, true))
    return [{ ...submission, choice: choice ?? null }]
  })]))
  change(run, { submissions })
}

function playOwedTurns(run: Run, news: NightNews) {
  const isAlive = (id: PlayerId) => getPlayer(run.core, id).life === 'alive'
  run.state.owedTurns.filter((id) => !isAlive(id)).forEach((id) => pretendOwedTurn(run, news, id))
  while (run.core.notices.length > 0 || run.core.bonus) {
    if (run.core.bonus) playOwedTurn(run, news, run.core.bonus)
    else if (!send(run, { type: 'notice_done' })) return
  }
}

function playOwedTurn(run: Run, news: NightNews, { playerId, turn }: { playerId: PlayerId; turn: NightTurn }) {
  const choice = chooseOwed(run, news, playerId, turn)
  const data = { turn: turn.id }
  const isPlayed = choice !== undefined &&
    send(run, { type: 'bonus_action', actorIds: [playerId], targetIds: choice.targetIds, data })
  if (isPlayed) noteMark(run, playerId, turn.id, choice)
  else send(run, { type: 'bonus_skip', data })
}

function chooseOwed(run: Run, news: NightNews, playerId: PlayerId, turn: NightTurn): Choice | undefined {
  const taskId: TaskId = `bonus:${turn.id as Exclude<TurnId, 'wolf_pack'>}`
  const choice = findSubmission(run.state, playerId, taskId)?.choice
  if (turn.id === 'cupid') return choice && isPaired(run, playerId, choice) ? choice : undefined
  if (choice && isActionComplete(run.core, turn, choice)) return choice
  return drawRequired(run, news, playerId, turn, taskId)
}

// the turn has no effect, but the player who has died without knowing must not notice
function pretendOwedTurn(run: Run, news: NightNews, playerId: PlayerId) {
  const { roleId } = getPlayer(run.core, playerId)
  const turn = roleId === null ? undefined : getBonusTurn(roleId)
  if (!turn || roleId === null) return
  const choice = findSubmission(run.state, playerId, `bonus:${roleId}`)?.choice ??
    drawRequired(run, news, playerId, turn, `bonus:${roleId}`)
  if (choice) noteMark(run, playerId, turn.id, choice)
}

function drawRequired(run: Run, news: NightNews, playerId: PlayerId, turn: NightTurn, taskId: TaskId): Choice | undefined {
  const choice = turn.required ? drawChoice(run.core, turn, playerId) : undefined
  if (choice) news.drawn.push({ playerId, taskId, choice })
  return choice
}

// a couple may have been told already, when the Cupid locked the choice
function isPaired(run: Run, cupidId: PlayerId, choice: Choice): boolean {
  return run.state.pairs.some((pair) => pair.cupidId === cupidId) ||
    (!findLocked(run, cupidId) && pairLovers(run, cupidId, choice.targetIds))
}

function findLocked({ state }: Run, playerId: PlayerId): boolean {
  return (state.submissions[playerId] ?? []).some(({ task, locked }) => locked && (task === 'cupid' || task === 'bonus:cupid'))
}

function playTurn(run: Run, news: NightNews, turn: NightTurn) {
  const actorIds = getActors(run.core, turn).map(({ id }) => id)
  if (turn.kind === 'draw') {
    send(run, { type: 'night_action', actorIds, data: { turn: turn.id } })
    if (turn.id !== 'gambler') noteResult(run, news, turn.id, actorIds, run.core.night?.actions[turn.id]?.targetIds ?? [])
    return
  }
  const choice = chooseTogether(run, news, turn, actorIds)
  const isPlayed = choice !== undefined && isActionComplete(run.core, turn, choice) && act(run, turn, actorIds, choice)
  if (!isPlayed) send(run, { type: 'skip_action', data: { turn: turn.id } })
  noteOutcome(run, news, turn, actorIds, choice)
}

function chooseTogether(run: Run, news: NightNews, turn: NightTurn, actorIds: readonly PlayerId[]): Choice | undefined {
  if (turn.id === 'wolf_pack') return tallyPack(run.state, run.core, turn)
  const [firstId = ''] = actorIds
  const choice = tallyShared(run.state, run.core, turn)
  if (turn.id === 'cupid') return choice && isPaired(run, firstId, choice) ? choice : undefined
  return choice ?? (turn.kind === 'arson' ? findBurn(run, turn, actorIds) : drawRequired(run, news, firstId, turn, turn.id))
}

// the button works without petrol too, and then the turn is simply over
function findBurn({ state }: Run, turn: NightTurn, actorIds: readonly PlayerId[]): Choice | undefined {
  return actorIds.map((id) => findSubmission(state, id, turn.id)?.choice).find((choice) => choice?.burn) ?? undefined
}

function act(run: Run, turn: NightTurn, actorIds: PlayerId[], { targetIds, ...data }: Choice): boolean {
  return send(run, { type: 'night_action', actorIds, targetIds, data: { turn: turn.id, ...data } })
}

function noteOutcome(run: Run, news: NightNews, turn: NightTurn, actorIds: PlayerId[], choice: Choice | undefined) {
  const [firstId = ''] = actorIds
  if (turn.id === 'wolf_pack') {
    const { targetIds = [], extraBite, convert = false } = choice ?? {}
    return say(run, 'pack', { kind: 'pack_target', targetIds: extraBite === undefined ? targetIds : [...targetIds, extraBite], convert })
  }
  if (listSharers(run.core, turn.id).length > 0) {
    say(run, `role:${turn.id}`, { kind: 'shared_choice', turn: turn.id, choice: choice ?? null })
  }
  if (!choice) return
  if (turn.kind === 'side') rememberRole(run, firstId, choice.side === 'wolf' ? 'werewolf' : 'villager')
  noteMark(run, firstId, turn.id, choice)
  noteLanding(run, news, turn.id, actorIds, choice)
  noteResult(run, news, turn.id, actorIds, choice.targetIds)
}

function noteResult(run: Run, news: NightNews, turn: TurnId, playerIds: PlayerId[], targetIds: readonly PlayerId[]) {
  const line = describeResult(run, turn, targetIds)
  if (line && !run.state.answeredTurns.includes(turn) && !isToldAtNightfall(run, turn)) news.results.push({ playerIds, line })
}

// names drawn by the server are given out as the night opens, unless a trained wolf holds them back
function isToldAtNightfall({ core }: Run, turn: TurnId): boolean {
  return (turn === 'aura_seer' || turn === 'red_hood') && !areResultsLate(core)
}

function noteMark(run: Run, playerId: PlayerId, turn: TurnId, { targetIds }: Choice) {
  const { roleId } = getPlayer(run.core, playerId)
  if (roleId !== null && LASTING_TURN_IDS.has(turn)) {
    change(run, { marks: { ...run.state.marks, [playerId]: { roleId, targetIds } } })
  }
}

// a stand-in is never mentioned: the holder only hears that it did not work
function noteLanding(run: Run, news: NightNews, turn: TurnId, playerIds: PlayerId[], { targetIds, burn }: Choice) {
  if (turn !== 'cult_leader' && turn !== 'arsonist') return
  const list = turn === 'cult_leader' ? 'recruited' : 'doused'
  const { landed } = run.state
  if (burn) return change(run, { landed: { ...landed, doused: [] } })
  const [targetId = ''] = targetIds
  const success = redirectAim(getStandIn(run.core), targetId) === targetId
  if (success) change(run, { landed: { ...landed, [list]: [...new Set([...landed[list], targetId])] } })
  news.results.push({ playerIds, line: { kind: 'landed', round: run.core.round, turn, targetId, success } })
}

// judged while everything else of the night is known and nothing has happened yet
function noteGamble(run: Run, news: NightNews) {
  const action = run.core.night?.actions.gambler
  const [targetId] = action?.targetIds ?? []
  if (!action || targetId === undefined) return
  const right = isGamblerRight(run.core, targetId)
  news.results.push({ playerIds: action.actorIds, line: { kind: 'gamble', round: run.core.round, targetId, right } })
}
