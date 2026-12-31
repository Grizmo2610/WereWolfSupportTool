import { countInDeck } from '../turns.ts'
import { isInPlay, listPlayers } from '../players.ts'
import { change, readCore, say, type Run } from './run.ts'
import { AWAY_LIMIT_MS, GRACE_MS } from './settings.ts'
import { isNightDone } from './tasks.ts'
import type { Clock, OnlineGame, OnlinePhase, PauseReason } from './types.ts'

const UNPAUSABLE_PHASES: ReadonlySet<OnlinePhase> = new Set<OnlinePhase>(['resolving', 'end', 'paused', 'error'])

export function openPhase(run: Run, phase: OnlinePhase, durationMs: number | null) {
  const deadline = durationMs === null ? null : run.now + durationMs
  setPhase(run, phase, { deadline, cutoff: deadline === null ? null : deadline + GRACE_MS })
}

// the night's choices still arrive until the cutoff, which is all this step waits for
export function openResolving(run: Run, closedAt: number) {
  const { stepId, deadline, earliestEnd } = run.state
  const isEarly = deadline !== null && closedAt < deadline
  setPhase(run, 'resolving', { deadline: closedAt + GRACE_MS, cutoff: closedAt + GRACE_MS })
  change(run, { graceStepId: stepId, closedEarly: isEarly || undefined, fullDeadline: isEarly ? deadline : undefined, earliestEnd })
}

export function reopenNightIfUnsettled(run: Run): boolean {
  const { closedEarly, fullDeadline, earliestEnd } = run.state
  if (!closedEarly || fullDeadline === undefined || run.now > fullDeadline + GRACE_MS || isNightDone(run.state, run.core)) return false
  if (run.now >= fullDeadline) {
    change(run, { closedEarly: undefined, deadline: fullDeadline + GRACE_MS, cutoff: fullDeadline + GRACE_MS })
    return true
  }
  setPhase(run, 'night', { deadline: fullDeadline, cutoff: fullDeadline + GRACE_MS })
  change(run, { earliestEnd })
  return true
}

function setPhase(run: Run, phase: OnlinePhase, clock: Pick<OnlineGame, 'deadline' | 'cutoff'>) {
  const stepCount = run.state.stepCount + 1
  change(run, {
    phase, stepCount, stepId: `${run.core.round}.${stepCount}`, graceStepId: undefined, closedEarly: undefined, earliestEnd: undefined, fullDeadline: undefined, ...clock,
  })
}

// the round and the place of a step in the game, both of which everyone can count
export function readStepId(stepId: string): { round: number; count: number } | undefined {
  const [, round, count] = /^(\d{1,9})\.(\d{1,9})$/.exec(stepId) ?? []
  return round === undefined || count === undefined ? undefined : { round: Number(round), count: Number(count) }
}

export function canPause({ phase }: OnlineGame): boolean {
  return !UNPAUSABLE_PHASES.has(phase)
}

export function pauseGame(run: Run, reason: PauseReason) {
  const { phase, deadline, cutoff, earliestEnd, fullDeadline } = run.state
  change(run, {
    phase: 'paused',
    pausedFrom: {
      phase,
      remainingMs: deadline === null ? null : Math.max(deadline - run.now, 0),
      pausedAt: run.now,
      clock: { deadline, cutoff, earliestEnd, fullDeadline },
    },
    deadline: null,
    cutoff: null,
  })
  say(run, 'public', { kind: 'paused', reason })
}

export function resumeGame(run: Run) {
  const { pausedFrom } = run.state
  if (!pausedFrom) return
  const { phase, pausedAt, clock } = pausedFrom
  change(run, { phase, pausedFrom: undefined, ...shiftClock(clock, run.now - pausedAt) })
  say(run, 'public', { kind: 'resumed' })
}

export function shiftClock({ deadline, cutoff, earliestEnd, fullDeadline }: Clock, byMs: number): Clock {
  const shift = <Time extends number | null | undefined>(time: Time) => (typeof time === 'number' ? time + byMs : time) as Time
  return { deadline: shift(deadline), cutoff: shift(cutoff), earliestEnd: shift(earliestEnd), fullDeadline: shift(fullDeadline) }
}

export function isMostlyAway({ game, offlineIds }: OnlineGame): boolean {
  const players = listPlayers(readCore(game)).filter(isInPlay)
  return players.filter(({ id }) => offlineIds.includes(id)).length * 2 > players.length
}

// deaths change who counts, so this is looked at after every step
export function refreshAway(run: Run) {
  const awaySince = isMostlyAway(run.state) ? run.state.awaySince ?? run.now : null
  if (awaySince !== run.state.awaySince) change(run, { awaySince })
}

export function getAwayLimit(state: OnlineGame): number | null {
  return state.awaySince !== null && canPause(state) ? state.awaySince + AWAY_LIMIT_MS : null
}

// when the night may close before its time, which no device is told
export function getEarlyEnd(state: OnlineGame): number | null {
  if (state.phase !== 'night' || !state.settings.endNightEarly || state.earliestEnd === undefined) return null
  return isNightDone(state, readCore(state.game)) ? state.earliestEnd : null
}

// the moment of the next tick
export function getNextDue(state: OnlineGame): number | null {
  const { phase, deadline, cutoff, saveRetry } = state
  if (phase === 'end' || phase === 'paused' || phase === 'error') return null
  if (saveRetry) return saveRetry.nextAt
  const phaseEnd = phase === 'night' ? deadline : cutoff === null ? null : cutoff + 1
  const times = [phaseEnd, getEarlyEnd(state), getAwayLimit(state)].filter((time) => time !== null)
  return times.length > 0 ? Math.min(...times) : null
}

export function isInDeck(run: Run, roleId: Parameters<typeof countInDeck>[1]): boolean {
  return countInDeck(run.core, roleId) > 0
}
