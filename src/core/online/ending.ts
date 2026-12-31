import { openPhase } from './clock.ts'
import { change, say, send, type Run } from './run.ts'

export function finishGame(run: Run) {
  const { winner } = run.core
  send(run, { type: 'end_game' })
  closeGame(run)
  if (winner) say(run, 'public', { kind: 'winner', winner })
}

export function cancelGame(run: Run) {
  send(run, { type: 'cancel_game' })
  closeGame(run)
  say(run, 'public', { kind: 'cancelled' })
}

function closeGame(run: Run) {
  openPhase(run, 'end', null)
  change(run, { pausedFrom: undefined, saveRetry: undefined, awaySince: null })
}
