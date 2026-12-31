import { change, type Run } from './run.ts'
import { GRACE_MS, SAVE_RETRY_DELAYS_MS } from './settings.ts'
import type { OnlineGame, OnlineReject, PlayerId, RetriedInput, SaveRetry, StepResult, TaskId } from './types.ts'

type Step = (state: OnlineGame, input: RetriedInput, now: number) => StepResult

interface FailedStep {
  input: RetriedInput
  now: number
}

export function scheduleRetry(run: Run, failed: FailedStep, step: Step): OnlineReject | undefined {
  const { state, now } = run
  const retry = state.saveRetry ?? holdStep(run, failed, step)
  if (!retry) return 'not_available'
  const attempt = retry.attempt + 1
  const delay = SAVE_RETRY_DELAYS_MS[attempt - 1]
  if (delay !== undefined) {
    change(run, { saveRetry: { ...retry, attempt, nextAt: now + delay } })
    return undefined
  }
  const stepCount = state.stepCount + 1
  change(run, { phase: 'error', stepCount, stepId: `${run.core.round}.${stepCount}`, saveRetry: { ...retry, attempt, nextAt: null } })
  return undefined
}

// nothing is held when the input closed no step: such a command is simply refused
function holdStep(run: Run, { input, now }: FailedStep, step: Step): SaveRetry | undefined {
  const { state } = run
  const after = step(state, input, now).state
  if (after.phase === state.phase && after.stepId === state.stepId) return undefined
  // the night has closed even though nobody could be told, so its one cutoff counts from that moment
  if (state.phase === 'night' && after.phase !== 'paused' && state.deadline !== null) {
    change(run, { cutoff: Math.min(now, state.deadline) + GRACE_MS, closedEarly: now < state.deadline || undefined })
  }
  return { phase: state.phase, stepId: state.stepId, input, receivedAt: now, attempt: 0, nextAt: null }
}

// repeating the older choice would undo the newer one, and the night closes without it just as well
export function replaceHeldChoice(run: Run, playerId: PlayerId, task: TaskId) {
  const { saveRetry } = run.state
  if (saveRetry?.input.type !== 'player') return
  const { input } = saveRetry
  if (input.playerId !== playerId || input.action.type !== 'submit' || input.action.task !== task) return
  change(run, { saveRetry: { ...saveRetry, input: { type: 'tick' } } })
}

export function reopenFailedStep(run: Run) {
  const { saveRetry } = run.state
  if (!saveRetry) return
  const { phase, stepId } = saveRetry
  change(run, { phase, stepId, saveRetry: { ...saveRetry, attempt: 0, nextAt: run.now } })
}
