import { getLynchVictimId, canPardon } from '../day.ts'
import { getPlayer, isInPlay, listPlayers } from '../players.ts'
import { syncMemberships } from './channels.ts'
import { isInDeck, openPhase } from './clock.ts'
import { finishGame } from './ending.ts'
import { announceDeath, isVotable, showCard, tellNewRoles } from './roleNews.ts'
import { change, say, send, tell, type Run } from './run.ts'
import { MAYOR_MS, RELIC_RESULT_MS, toMs, VOTE_CLOSING_MS, VOTE_RESULT_MS } from './settings.ts'
import { rankBallots } from './ballots.ts'
import type { Ballot, OnlineReject, PlayerId, Verdict } from './types.ts'

export function openDiscussion(run: Run) {
  send(run, { type: 'start_discussion' })
  openPhase(run, 'discussion', toMs(run.state.settings.discussionSeconds))
}

export function openVote(run: Run) {
  send(run, { type: 'start_vote' })
  openPhase(run, 'vote', toMs(run.state.settings.voteSeconds))
  change(run, { ballots: {}, fullDeadline: run.state.deadline ?? undefined, verdict: undefined, pardonBy: undefined, pardonTried: [] })
}

export function castBallot(run: Run, playerId: PlayerId, ballot: Ballot): OnlineReject | undefined {
  if (run.state.phase !== 'vote' || !canVote(run, playerId)) return 'not_allowed'
  if (ballot.kind === 'player' && !isVotable(run, ballot.targetId)) return 'invalid'
  change(run, { ballots: { ...run.state.ballots, [playerId]: ballot } })
  adjustVoteEnd(run)
  return undefined
}

export function canVote({ core }: Pick<Run, 'core'>, playerId: PlayerId): boolean {
  return isInPlay(getPlayer(core, playerId)) && !core.day?.voteless.includes(playerId)
}

// brought forward once everyone has answered, and put back when a shot takes a ballot away
function adjustVoteEnd(run: Run) {
  const { ballots, deadline, cutoff, fullDeadline } = run.state
  if (deadline === null || cutoff === null || fullDeadline === undefined) return
  const isDone = listPlayers(run.core).every(({ id }) => !canVote(run, id) || ballots[id])
  const next = isDone ? Math.min(deadline, run.now + VOTE_CLOSING_MS) : fullDeadline
  change(run, { deadline: next, cutoff: next + cutoff - deadline })
}

export function closeVote(run: Run) {
  const { verdict, line } = rankBallots(run)
  say(run, 'public', line)
  change(run, { verdict })
  const mayWait = verdict.kind === 'player' || (verdict.kind === 'tie' && isInDeck(run, 'scapegoat'))
  if (isInDeck(run, 'mayor') && mayWait) openPhase(run, 'mayor', MAYOR_MS)
  else settleLynch(run)
}

export function findCandidate({ core }: Pick<Run, 'core'>, verdict: Verdict | undefined): PlayerId | undefined {
  if (verdict?.kind === 'player') return verdict.targetId
  return verdict?.kind === 'tie' ? getLynchVictimId(core, undefined, true) : undefined
}

// the first press that can work is kept; every other press looks the same to whoever made it
export function pardon(run: Run, playerId: PlayerId): OnlineReject | undefined {
  const { roleId, life, usedAbilities } = getPlayer(run.core, playerId)
  if (run.state.phase !== 'mayor' || roleId !== 'mayor' || life === 'dead' || usedAbilities.includes('mayor')) return 'not_allowed'
  const { pardonBy, pardonTried, verdict } = run.state
  const works = pardonBy === undefined && canPardon(run.core, findCandidate(run, verdict), playerId)
  change(run, { pardonTried: [...new Set([...pardonTried, playerId])], ...(works && { pardonBy: playerId }) })
  return undefined
}

export function settleLynch(run: Run) {
  const { verdict = { kind: 'void' }, pardonBy } = run.state
  const candidateId = findCandidate(run, verdict)
  const pendingRole = run.core.pendingDeaths.find(({ playerId }) => playerId === candidateId)?.roleId
  const roleId = pendingRole ?? (candidateId === undefined ? null : getPlayer(run.core, candidateId).roleId)
  sendLynch(run, verdict, pardonBy)
  tellLynch(run, verdict, roleId)
  tellNewRoles(run)
  syncMemberships(run)
  if (run.core.winner) return finishGame(run)
  const isLast = (run.core.day?.lynchesLeft ?? 0) === 0
  openPhase(run, 'vote_result', isLast && isInDeck(run, 'relic_keeper') ? RELIC_RESULT_MS : VOTE_RESULT_MS)
  change(run, { relicChoice: undefined })
}

function sendLynch(run: Run, verdict: Verdict, pardonBy: PlayerId | undefined) {
  const tie = verdict.kind === 'tie' && isInDeck(run, 'scapegoat')
  const isSent = send(run, {
    type: 'lynch',
    actorIds: pardonBy === undefined ? [] : [pardonBy],
    targetIds: verdict.kind === 'player' ? [verdict.targetId] : [],
    data: { ...(tie && { tie }), ...(pardonBy !== undefined && { pardon: true }) },
  })
  if (!isSent) send(run, { type: 'lynch', targetIds: [] })
}

function tellLynch(run: Run, verdict: Verdict, roleId: Parameters<typeof announceDeath>[2]) {
  const result = run.core.day?.lastLynch
  const playerId = result?.playerId ?? undefined
  if (verdict.kind === 'void') return say(run, 'public', { kind: 'nobody_lynched' })
  // a pardon after a tie must look like a tie nobody pays for
  if (verdict.kind === 'tie' && (playerId === undefined || result?.pardonedBy !== undefined)) return say(run, 'public', { kind: 'tie' })
  if (playerId === undefined) return say(run, 'public', { kind: 'nobody_lynched' })
  if (result?.pardonedBy !== undefined) return say(run, 'public', { kind: 'pardoned', playerId })
  if (result?.spared) {
    showCard(run, playerId, 'prince')
    return say(run, 'public', { kind: 'prince_shown', playerId })
  }
  say(run, 'public', { kind: verdict.kind === 'tie' ? 'scapegoat_died' : 'lynched', ...announceDeath(run, playerId, roleId) })
}

export function hasShot({ core, state }: Pick<Run, 'core' | 'state'>, playerId: PlayerId): boolean {
  return core.shotRound === core.round || state.emptyShots[playerId] === core.round
}

export function shoot(run: Run, playerId: PlayerId, targetId: PlayerId): OnlineReject | undefined {
  const { core, state } = run
  const shooter = getPlayer(core, playerId)
  const isOpen = state.phase === 'discussion' || state.phase === 'vote'
  if (!isOpen || shooter.roleId !== 'bounty_hunter' || !isInPlay(shooter) || hasShot(run, playerId)) return 'not_allowed'
  const target = core.players[targetId]
  if (!target || !isInPlay(target) || targetId === playerId) return 'invalid'
  // without effect for someone who has died unannounced, whose own receipt must look the same
  if (shooter.life !== 'alive') {
    change(run, { emptyShots: { ...state.emptyShots, [playerId]: core.round } })
    tell(run, playerId, { kind: 'shot_fired', targetId })
    return undefined
  }
  const roleId = core.pendingDeaths.find((death) => death.playerId === targetId)?.roleId ?? target.roleId
  if (!send(run, { type: 'bounty_shot', actorIds: [playerId], targetIds: [targetId] })) return 'invalid'
  tell(run, playerId, { kind: 'shot_fired', targetId })
  say(run, 'public', { kind: 'shot', ...announceDeath(run, targetId, roleId) })
  tellNewRoles(run)
  syncMemberships(run)
  if (run.core.winner) finishGame(run)
  else if (state.phase === 'vote') dropBallots(run, targetId)
  return undefined
}

function dropBallots(run: Run, deadId: PlayerId) {
  const kept = Object.entries(run.state.ballots)
    .filter(([voterId, ballot]) => voterId !== deadId && !(ballot.kind === 'player' && ballot.targetId === deadId))
  change(run, { ballots: Object.fromEntries(kept) })
  adjustVoteEnd(run)
}

export function chooseRelic(run: Run, playerId: PlayerId, fromId: PlayerId | null): OnlineReject | undefined {
  if (!listRelics(run, playerId)) return 'not_allowed'
  if (fromId !== null && !run.core.hanged.some((candidate) => candidate.fromId === fromId)) return 'invalid'
  change(run, { relicChoice: { playerId, fromId } })
  return undefined
}

// offered once a day, after the last vote, for those who really died by it
export function listRelics({ core, state }: Pick<Run, 'core' | 'state'>, playerId: PlayerId) {
  const player = getPlayer(core, playerId)
  const phase = state.pausedFrom?.phase ?? state.phase
  const isOpen = phase === 'vote_result' && core.day?.lynchesLeft === 0 && core.hanged.length > 0
  const isFree = !core.couples.some((couple) => couple.includes(playerId))
  return isOpen && player.roleId === 'relic_keeper' && isInPlay(player) && isFree ? core.hanged : undefined
}
