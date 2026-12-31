import { listPlayers } from '../players.ts'
import { syncMemberships } from './channels.ts'
import { openPhase } from './clock.ts'
import { finishGame } from './ending.ts'
import { pairLastCouple } from './nightfall.ts'
import { playNight, type NightNews } from './playNight.ts'
import { announceDeath, tellNewRoles } from './roleNews.ts'
import { say, send, tell, type Run } from './run.ts'
import { DAWN_MS } from './settings.ts'
import { findSubmission } from './tasks.ts'

export function resolveNight(run: Run) {
  const news = playNight(run)
  tellNight(run, news)
  send(run, { type: 'resolve_night' })
  announceDawn(run)
  pairLastCouple(run)
  tellNewRoles(run)
  syncMemberships(run)
  if (run.core.winner) finishGame(run)
  else openPhase(run, 'dawn', DAWN_MS)
}

function tellNight(run: Run, { tasks, drawn, results }: NightNews) {
  for (const { playerId, task } of tasks) {
    const auto = drawn.find((entry) => entry.playerId === playerId && entry.taskId === task.id)
    const choice = auto?.choice ?? findSubmission(run.state, playerId, task.id)?.choice ?? null
    tell(run, playerId, { kind: 'choice', round: run.core.round, task: task.id, choice, ...(auto && { auto: true }) })
  }
  for (const { playerIds, line } of results) playerIds.forEach((id) => tell(run, id, line))
}

function announceDawn(run: Run) {
  const { day, round, winner } = run.core
  if (!day) return
  // by seat, since core's own order follows the causes
  const deaths = listPlayers(run.core).flatMap(({ id }) => day.announced.find(({ playerId }) => playerId === id) ?? [])
  say(run, 'public', { kind: 'dawn', round, dead: deaths.map(({ playerId, roleId }) => announceDeath(run, playerId, roleId)) })
  const listLiving = (ids: readonly string[]) =>
    listPlayers(run.core).filter(({ id, life }) => life !== 'dead' && ids.includes(id)).map(({ id }) => id)
  const mutedIds = listLiving(day.muted)
  if (mutedIds.length > 0) say(run, 'public', { kind: 'silenced', mutedIds, votelessIds: listLiving(day.voteless) })
  if (day.swapped && run.state.settings.announceSwap) say(run, 'public', { kind: 'roles_swapped' })
  if (day.lynchesLeft > 1 && !winner) say(run, 'public', { kind: 'two_lynches' })
}
