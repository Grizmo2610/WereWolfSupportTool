import { writeLine } from './chat.ts'
import {
  canPause, getAwayLimit, getEarlyEnd, isMostlyAway, openResolving, pauseGame, readStepId, refreshAway, reopenNightIfUnsettled, resumeGame, shiftClock,
} from './clock.ts'
import { resolveNight } from './dawn.ts'
import { castBallot, chooseRelic, closeVote, openDiscussion, openVote, pardon, settleLynch, shoot } from './dayFlow.ts'
import { cancelGame } from './ending.ts'
import { openNight } from './nightfall.ts'
import { change, finishRun, startRun, type Run } from './run.ts'
import { ADDED_TIME_MS, GRACE_MS, MAX_IDLE_ROUNDS } from './settings.ts'
import { submitChoice } from './submit.ts'
import { reopenFailedStep, replaceHeldChoice, scheduleRetry } from './saveRetry.ts'
import type { GameHostCommand, OnlineGame, OnlineInput, OnlineReject, PlayerAction, PlayerId, SaveRetry, StepResult } from './types.ts'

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
      return scheduleRetry(run, input.failed ?? { input: { type: 'tick' }, now: run.now }, step)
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
  const isOlder = step !== undefined && step.count < state.stepCount
  // the form is locked once the night has closed, and only what was sent before still counts
  if (action.type === 'submit' && state.phase === 'resolving' && stepId !== state.graceStepId) return isOlder || stepId === state.stepId ? 'too_late' : 'stale_step'
  const isLateChat = action.type === 'chat' && isOlder && step.round === core.round
  if (stepId !== state.stepId && stepId !== state.graceStepId && !isLateChat) return isOlder ? 'too_late' : 'stale_step'
  if (state.phase === 'paused' || state.phase === 'error' || isStepHeld(state, action)) return 'not_available'
  return state.cutoff !== null && now > state.cutoff ? 'too_late' : undefined
}

function findHostProblem({ state }: Run, { gameId, stepId }: Extract<StepCommand, { type: 'host' }>): OnlineReject | undefined {
  if (gameId !== state.gameId) return 'stale_game'
  if (stepId !== state.stepId) return 'stale_step'
  return state.saveRetry && state.phase !== 'error' ? 'not_available' : undefined
}

// a closed step that waits to be stored again takes nothing new, except the last choices of a night
function isStepHeld({ saveRetry, phase }: OnlineGame, action: PlayerAction): boolean {
  return saveRetry !== undefined && !(phase === 'night' && action.type === 'submit')
}

function act(run: Run, playerId: PlayerId, action: PlayerAction): OnlineReject | undefined {
  const reject = applyAction(run, playerId, action)
  if (!reject && !run.state.roundHadInput) change(run, { roundHadInput: true })
  if (!reject && action.type === 'submit') replaceHeldChoice(run, playerId, action.task)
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
      if (phase !== 'error') return 'not_available'
      reopenFailedStep(run)
      return undefined
  }
}

// also starts the clock again after it has run out while the host was to open the vote
function addTime(run: Run): undefined {
  const deadline = Math.max(run.state.deadline ?? run.now, run.now) + ADDED_TIME_MS
  change(run, { deadline, cutoff: deadline + GRACE_MS })
}

function advance(run: Run) {
  const { saveRetry } = run.state
  if (saveRetry && !repeatFailedStep(run, saveRetry)) return
  // every turn of this loop closes a step, and a step opened now is never over yet
  while (closeDueStep(run)) refreshAway(run)
}

// judged at the moment the input came in, so it counts exactly as it did the first time
function repeatFailedStep(run: Run, { input, receivedAt, nextAt }: SaveRetry): boolean {
  const { now, state, answer } = run
  if (nextAt === null || now < nextAt) return false
  change(run, { saveRetry: undefined })
  run.now = receivedAt
  // a refusal means the same input has got through meanwhile, and the step closes all the same
  applyInput(run, input)
  refreshAway(run)
  while (closeDueStep(run)) refreshAway(run)
  run.now = now
  // only whoever sent the present input reads the answer
  run.answer = answer
  // a new step starts when people can see it, but the cutoff of a night never moves
  const isOpened = run.state.stepId !== state.stepId && run.state.phase !== 'resolving'
  if (isOpened) change(run, shiftClock(run.state, now - receivedAt))
  return true
}

function closeDueStep(run: Run): boolean {
  const { state, now } = run
  if (state.phase === 'end' || state.phase === 'paused' || state.phase === 'error') return false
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
      if (!reopenNightIfUnsettled(run)) resolveNight(run)
      return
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
