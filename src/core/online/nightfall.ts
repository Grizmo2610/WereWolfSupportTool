import { drawTargets, getActors, getCurrentTurn, isPackSick } from '../night.ts'
import { getPlayer, listHolders, listPlayers } from '../players.ts'
import { getBonusTurn } from '../turns.ts'
import type { GameState } from '../types.ts'
import { awaitsLastCouple } from '../win.ts'
import { syncMemberships } from './channels.ts'
import { openPhase } from './clock.ts'
import { finishGame } from './ending.ts'
import { introducePairs, showCard, tellNewRoles } from './roleNews.ts'
import { change, say, send, tell, type Run } from './run.ts'
import { SHORTEST_NIGHT_MS, toMs } from './settings.ts'
import { describeResult } from './submit.ts'
import { areResultsLate } from './tasks.ts'

export function openNight(run: Run) {
  const before = run.core
  send(run, { type: 'start_night' })
  if (!run.core.winner) handOverRelic(run)
  pairLastCouple(run)
  if (run.core.winner) return finishGame(run)
  change(run, {
    submissions: {}, answeredTurns: [], pairs: [], roundHadInput: false, relicChoice: undefined, verdict: undefined,
    owedTurns: listOwedTurns(before, run.core),
  })
  const { settings } = run.state
  openPhase(run, 'night', toMs(run.core.round === 1 ? settings.firstNightSeconds : settings.nightSeconds))
  change(run, { earliestEnd: run.now + SHORTEST_NIGHT_MS })
  buryGhost(run)
  tellNewRoles(run)
  syncMemberships(run)
  if (run.core.round === 1) introducePairs(run)
  warnPack(run)
  tellDraws(run)
}

function handOverRelic(run: Run) {
  const { relicOffer } = run.core
  if (!relicOffer) return
  const { relicChoice } = run.state
  const fromId = relicChoice?.playerId === relicOffer.playerId ? relicChoice.fromId : null
  const isTaken = fromId !== null && fromId !== undefined && relicOffer.candidates.some((candidate) => candidate.fromId === fromId)
  if (!isTaken || !send(run, { type: 'relic_take', targetIds: [fromId] })) send(run, { type: 'relic_skip' })
}

// a new Cupid left alone with one other player has nobody else to choose
export function pairLastCouple(run: Run) {
  if (run.core.winner || !awaitsLastCouple(run.core)) return
  while (run.core.notices.length > 0 && run.core.bonus?.turn.id !== 'cupid') send(run, { type: 'notice_done' })
  const { bonus } = run.core
  if (!bonus) return
  const targetIds = listPlayers(run.core).filter(({ life }) => life === 'alive').map(({ id }) => id)
  send(run, { type: 'bonus_action', actorIds: [bonus.playerId], targetIds, data: { turn: 'cupid' } })
}

// core forgets the new role of someone who has died unannounced, but their device must not show it
function listOwedTurns(before: GameState, after: GameState): string[] {
  const secretlyDead = before.notices.filter(({ playerId }) => getPlayer(after, playerId).life === 'pending')
  return [...after.notices, ...secretlyDead].filter(({ roleId }) => getBonusTurn(roleId)).map(({ playerId }) => playerId)
}

function buryGhost(run: Run) {
  if (getCurrentTurn(run.core)?.id !== 'ghost') return
  const ghosts = listHolders(run.core, ['ghost'])
  send(run, { type: 'next_turn' })
  for (const { id } of ghosts) {
    showCard(run, id, 'ghost')
    say(run, 'public', { kind: 'ghost', playerId: id })
  }
}

function warnPack(run: Run) {
  const pack = run.core.night?.turns.find(({ id }) => id === 'wolf_pack')
  if (!pack) return
  if (isPackSick(run.core, pack)) say(run, 'pack', { kind: 'pack_sick' })
  else if (pack.targetCount > 1) say(run, 'pack', { kind: 'double_bite' })
}

function tellDraws(run: Run) {
  for (const turn of run.core.night?.turns ?? []) {
    if (turn.kind !== 'draw' || turn.id === 'gambler' || areResultsLate(run.core)) continue
    const line = describeResult(run, turn.id, drawTargets(run.core, turn))
    if (line) getActors(run.core, turn).forEach(({ id }) => tell(run, id, line))
  }
}
