import { writeLine } from './chat.ts'
import {
  canPause, getAwayLimit, getEarlyEnd, isMostlyAway, openResolving, pauseGame, readStepId, refreshAway, resumeGame,
} from './clock.ts'
import { resolveNight } from './dawn.ts'
import { castBallot, chooseRelic, closeVote, openDiscussion, openVote, pardon, settleLynch, shoot } from './dayFlow.ts'
import { cancelGame } from './ending.ts'
import { openNight } from './nightfall.ts'
import { change, finishRun, startRun, type Run } from './run.ts'
import { ADDED_TIME_MS, GRACE_MS, MAX_IDLE_ROUNDS, SAVE_RETRY_DELAYS_MS } from './settings.ts'
import { submitChoice } from './submit.ts'
import type { GameHostCommand, OnlineGame, OnlineInput, OnlineReject, PlayerAction, PlayerId, StepResult } from './types.ts'

type StepCommand = Extract<OnlineInput, { gameId: string }>

// the same state, input and time always give the same result
export function step(state: OnlineGame, input: OnlineInput, now: number): StepResult {
  const run = startRun(state, now)
  const reject = applyInput(run, input)
  if (reject) return { state, lines: [], problems: [], reject }
  if (input.type === 'save_failed') return finishRun(run)
  refreshAway(run)
  advance(run)
  return finishRun(run)
}

function applyInput(run: Run, input: OnlineInput): OnlineReject | undefined {
  switch (input.type) {
    case 'tick':
      return undefined
    case 'presence':
      return notePresence(run, input.onlineIds)
    case 'save_failed':
      return scheduleRetry(run)
    case 'player':
      return findStepProblem(run, input) ?? act(run, input.playerId, input.action)
    case 'host':
      return findHostProblem(run, input) ?? command(run, input.command)
  }
}

function notePresence(run: Run, onlineIds: readonly PlayerId[]): undefined {
  change(run, { offlineIds: run.state.game.players.map(({ id }) => id).filter((id) => !onlineIds.includes(id)) })
}

function findStepProblem({ state, core, now }: Run, { gameId, stepId, ...input }: Extract<StepCommand, { type: 'player' }>): OnlineReject | undefined {
  if (gameId !== state.gameId) return 'stale_game'
  if (!core.players[input.playerId]) return 'not_allowed'
  const { action } = input
  const step = readStepId(stepId)
  const isCurrent = stepId === state.stepId || (action.type === 'submit' && stepId === state.graceStepId)
  if (!isCurrent && action.type === 'chat' && step?.round === core.round && step.count < state.stepCount) return undefined
  if (!isCurrent) return step && step.count < state.stepCount ? 'too_late' : 'stale_step'
  if (state.phase === 'paused' || state.phase === 'error') return 'not_available'
  return state.cutoff !== null && now > state.cutoff ? 'too_late' : undefined
}

function findHostProblem({ state }: Run, { gameId, stepId, command }: Extract<StepCommand, { type: 'host' }>): OnlineReject | undefined {
  if (gameId !== state.gameId) return 'stale_game'
  // stopping a game means the same thing in every step
  return stepId === state.stepId || command === 'pause' || command === 'cancel' ? undefined : 'stale_step'
}

function act(run: Run, playerId: PlayerId, action: PlayerAction): OnlineReject | undefined {
  const reject = applyAction(run, playerId, action)
  if (!reject && !run.state.roundHadInput) change(run, { roundHadInput: true })
  return reject
}

function applyAction(run: Run, playerId: PlayerId, action: PlayerAction): OnlineReject | undefined {
  switch (action.type) {
    case 'submit':
      return run.state.phase === 'night' || run.state.phase === 'resolving' ? submitChoice(run, playerId, action) : 'not_allowed'
    case 'vote':
      return castBallot(run, playerId, action.ballot)
    case 'shoot':
      return shoot(run, playerId, action.targetId)
    case 'pardon':
      return pardon(run, playerId)
    case 'relic':
      return chooseRelic(run, playerId, action.fromId)
    case 'chat':
      return writeLine(run, playerId, action.channel, action.text)
  }
}

function command(run: Run, name: GameHostCommand): OnlineReject | undefined {
  const { phase } = run.state
  switch (name) {
    case 'add_time':
      return phase === 'discussion' ? addTime(run) : 'not_available'
    case 'open_vote':
      if (phase !== 'discussion') return 'not_available'
      openVote(run)
      return undefined
    case 'pause':
      if (!canPause(run.state)) return 'not_available'
      pauseGame(run, 'host')
      return undefined
    case 'resume':
      if (phase !== 'paused' || isMostlyAway(run.state)) return 'not_available'
      resumeGame(run)
      return undefined
    case 'cancel':
      if (phase === 'end') return 'not_available'
      cancelGame(run)
      return undefined
    case 'retry_save':
      return phase === 'error' ? retrySave(run) : 'not_available'
  }
}

// also starts the clock again after it has run out while the host was to open the vote
function addTime(run: Run): undefined {
  const deadline = Math.max(run.state.deadline ?? run.now, run.now) + ADDED_TIME_MS
  change(run, { deadline, cutoff: deadline + GRACE_MS })
}

function scheduleRetry(run: Run): undefined {
  const { state, now } = run
  const attempt = (state.saveRetry?.attempt ?? 0) + 1
  const phase = state.phase === 'error' ? state.saveRetry?.phase ?? state.phase : state.phase
  const delay = SAVE_RETRY_DELAYS_MS[attempt - 1]
  if (delay !== undefined) return change(run, { saveRetry: { phase, attempt, nextAt: now + delay } }) as undefined
  const stepCount = state.stepCount + 1
  change(run, { phase: 'error', stepCount, stepId: `${run.core.round}.${stepCount}`, saveRetry: { phase, attempt, nextAt: null } })
}

function retrySave(run: Run): undefined {
  const { saveRetry } = run.state
  if (saveRetry) change(run, { phase: saveRetry.phase, saveRetry: { phase: saveRetry.phase, attempt: 0, nextAt: run.now } })
}

function advance(run: Run) {
  // every turn of this loop closes a step, and a step opened now is never over yet
  while (closeDueStep(run)) refreshAway(run)
}

function closeDueStep(run: Run): boolean {
  const { state, now } = run
  if (state.phase === 'end' || state.phase === 'paused' || state.phase === 'error') return false
  if (state.saveRetry) {
    if (state.saveRetry.nextAt === null || now < state.saveRetry.nextAt) return false
    change(run, { saveRetry: undefined })
  }
  const awayLimit = getAwayLimit(state)
  if (awayLimit !== null && now >= awayLimit) {
    pauseGame(run, 'away')
    return false
  }
  if (state.phase === 'night') return closeNight(run)
  if (state.cutoff === null || now <= state.cutoff) return false
  closeStep(run)
  return true
}

function closeNight(run: Run): boolean {
  const { state, now } = run
  const earlyEnd = getEarlyEnd(state)
  const isEarly = earlyEnd !== null && now >= earlyEnd
  if (state.deadline === null || (now < state.deadline && !isEarly)) return false
  openResolving(run, Math.min(now, state.deadline))
  return true
}

function closeStep(run: Run) {
  switch (run.state.phase) {
    case 'reveal':
      return openNight(run)
    case 'resolving':
      return resolveNight(run)
    case 'dawn':
      return openDiscussion(run)
    case 'discussion':
      // without a cutoff the step waits for the host, with the clock standing at zero
      return run.state.settings.openVoteAutomatically ? openVote(run) : change(run, { cutoff: null })
    case 'vote':
      return closeVote(run)
    case 'mayor':
      return settleLynch(run)
    case 'vote_result':
      return (run.core.day?.lynchesLeft ?? 0) > 0 ? openVote(run) : closeRound(run)
  }
}

// a table that has stopped playing is not led through night after night
function closeRound(run: Run) {
  const idleRounds = run.state.roundHadInput ? 0 : run.state.idleRounds + 1
  change(run, { idleRounds })
  if (idleRounds < MAX_IDLE_ROUNDS) return openNight(run)
  pauseGame(run, 'idle')
  // counting starts over, and this round is not counted twice
  change(run, { idleRounds: 0, roundHadInput: true })
}
