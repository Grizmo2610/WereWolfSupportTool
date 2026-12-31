import { createGame, getGameState } from '../game.ts'
import { DEFAULT_CHOICE_OPTIONS, DEFAULT_RULE_OPTIONS } from '../options.ts'
import { listPlayers } from '../players.ts'
import { ROLE_IDS, type RoleId } from '../roles/roleIds.ts'
import { findNameProblems, findRoleProblems } from '../setup.ts'
import type { RoleCounts } from '../types.ts'
import { openPhase } from './clock.ts'
import { ONLINE_READY_ROLE_IDS } from './readyRoles.ts'
import { finishRun, startRun } from './run.ts'
import { completeSettings, toMs } from './settings.ts'
import type { CreateProblem, OnlineGame, OnlineSetup, StepResult } from './types.ts'

export function findSetupProblems({ players, roleCounts }: Pick<OnlineSetup, 'players' | 'roleCounts'>): CreateProblem[] {
  const isReady = Object.entries(roleCounts).every(([roleId, count]) => count === 0 || ONLINE_READY_ROLE_IDS.has(roleId as RoleId))
  return [
    ...findNameProblems(players.map(({ name }) => name)),
    ...findRoleProblems('no-card', roleCounts, players.length),
    ...(isReady ? [] : ['role_not_ready' as const]),
  ]
}

export function createOnlineGame(setup: OnlineSetup, now: number): StepResult | { createProblems: CreateProblem[] } {
  const createProblems = findSetupProblems(setup)
  if (createProblems.length > 0) return { createProblems }
  const settings = completeSettings(setup.settings)
  const game = createGame({
    mode: 'no-card',
    seed: setup.seed,
    players: setup.players.map(({ id, name, seat }) => ({ id, name, seat })),
    roleCounts: sortCounts(setup.roleCounts),
    // these two are settled by the online rules
    options: { ...DEFAULT_RULE_OPTIONS, ...DEFAULT_CHOICE_OPTIONS, ...setup.options, witch_sees_victim: false, announce_saboteur: false },
    discussionSeconds: settings.discussionSeconds,
    online: true,
  }, setup.gameId, new Date(now).toISOString())
  const toldRoles = Object.fromEntries(listPlayers(getGameState(game)).map(({ id, roleId }) => [id, roleId ?? 'villager']))
  const state: OnlineGame = {
    gameId: setup.gameId, stepId: '', stepCount: 0, game, phase: 'reveal', deadline: null, cutoff: null, settings,
    submissions: {}, ballots: {}, idleRounds: 0, roundHadInput: false, owedTurns: [], answeredTurns: [], pairs: [], pardonTried: [],
    emptyShots: {}, landed: { recruited: [], doused: [] }, marks: {}, bonds: [], toldRoles, shownCards: [], memberships: [],
    lineCount: 0, maskedAuthors: {}, offlineIds: [], awaySince: null,
  }
  const run = startRun(state, now)
  openPhase(run, 'reveal', toMs(settings.revealSeconds))
  return finishRun(run)
}

// sent to every device, so not even the order says anything about how the deck was put together
function sortCounts(roleCounts: RoleCounts): RoleCounts {
  return Object.fromEntries(ROLE_IDS.flatMap((id) => (roleCounts[id] ? [[id, roleCounts[id]]] : [])))
}
