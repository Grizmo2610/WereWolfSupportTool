import assert from 'node:assert/strict'

import { createOnlineGame, getNextDue, getView, ONLINE_READY_ROLE_IDS, step } from '../../src/core/online/index.ts'
import type { OnlineGame, OnlineInput } from '../../src/core/online/types.ts'
import { randomFraction } from '../../src/core/random.ts'
import type { RoleId } from '../../src/core/roles/roleIds.ts'
import { countRoles, fillWithVillagers } from '../../src/core/setup.ts'
import type { RoleCounts } from '../../src/core/types.ts'
import { chooseGameActions } from './gameChoices.ts'

const GAME_COUNT = 50
const MAX_ROUNDS = 40
const MAX_STEPS = MAX_ROUNDS * 12
const START_TIME = Date.UTC(2026, 0, 1)
const variedRoles = [...ONLINE_READY_ROLE_IDS].filter((role) => role !== 'villager' && role !== 'werewolf')
const covered = new Set<RoleId>()
const phases = new Set<OnlineGame['phase']>()
let ended = 0
let cancelled = 0
let totalCommands = 0
let totalTicks = 0

for (let gameIndex = 0; gameIndex < GAME_COUNT; gameIndex++) {
  const seed = String(gameIndex + 1)
  const counts = buildDeck(gameIndex)
  const players = Array.from({ length: countRoles(counts) }, (_, seat) => ({ id: 'player-' + seat, name: 'Người ' + (seat + 1), seat }))
  const created = createOnlineGame({
    gameId: 'game-' + seed, seed, players, roleCounts: counts,
    settings: { revealSeconds: 15, firstNightSeconds: 45, nightSeconds: 30, discussionSeconds: 60, voteSeconds: 20 },
  }, START_TIME)
  assert.ok(!('createProblems' in created), JSON.stringify(created))
  let state = created.state
  let now = START_TIME
  Object.keys(counts).forEach((role) => covered.add(role as RoleId))

  function play(input: OnlineInput, at: number) {
    const result = step(state, input, at)
    assert.equal(result.reject, undefined, JSON.stringify({ seed, phase: state.phase, input, reject: result.reject }))
    assert.deepEqual(result.problems, [], JSON.stringify({ seed, phase: state.phase }))
    state = result.state
    now = at
  }

  for (let index = 0; index < MAX_STEPS && state.phase !== 'end'; index++) {
    const initialStep = state.stepId
    const round = getView(state, { kind: 'spectator' }).round
    const spectator = getView(state, { kind: 'spectator' })
    assert.equal(spectator.you, null)
    assert.equal(spectator.pack, null)
    assert.equal(spectator.end, null)
    assert.equal(spectator.tasks.length, 0)
    phases.add(state.phase)
    if (round >= MAX_ROUNDS && state.phase === 'vote_result' && spectator.lynchesLeft === 0) break
    if (state.phase === 'paused') {
      play({ type: 'host', gameId: state.gameId, stepId: state.stepId, command: 'resume' }, now)
    }
    const sharedVote = randomFraction(seed, round, initialStep + ':vote')
    for (const { id } of players) {
      if (state.stepId !== initialStep) break
      const view = getView(state, { kind: 'player', id })
      const actions = chooseGameActions(view, (purpose) => randomFraction(seed, round, id + ':' + purpose), sharedVote)
      for (const action of actions) {
        if (state.stepId !== initialStep) break
        play({ type: 'player', playerId: id, gameId: state.gameId, stepId: state.stepId, action }, now)
        totalCommands++
      }
    }
    if (state.stepId !== initialStep) continue
    const due = getNextDue(state)
    assert.notEqual(due, null, 'A game step lost its alarm: ' + state.phase)
    assert.ok(due !== null && due >= now)
    play({ type: 'tick' }, due)
    totalTicks++
  }
  if (state.phase === 'end') ended++
  else {
    const round = getView(state, { kind: 'spectator' }).round
    assert.ok(round >= MAX_ROUNDS, 'Game did not advance to the end or reach its round cap: ' + seed)
    play({ type: 'host', gameId: state.gameId, stepId: state.stepId, command: 'cancel' }, now)
    assert.equal(state.phase, 'end')
    cancelled++
  }
}

assert.equal(covered.size, ONLINE_READY_ROLE_IDS.size)
process.stdout.write(JSON.stringify({ games: GAME_COUNT, ended, cancelled, roles: covered.size, phases: [...phases, 'end'], commands: totalCommands, ticks: totalTicks }) + '\n')

function buildDeck(index: number): RoleCounts {
  const roles: RoleCounts = { werewolf: 2, villager: 2 }
  for (let offset = 0; offset < 4 + index % 5; offset++) {
    const role = variedRoles[(index * 4 + offset) % variedRoles.length]
    if (role === undefined) continue
    roles[role] = role === 'twin' ? 2 : 1
    if (role === 'grandmother') roles.red_hood = 1
    if (role === 'red_hood') roles.grandmother = 1
  }
  return fillWithVillagers(roles, 8)
}
