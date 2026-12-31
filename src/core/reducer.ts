import { canShootAt, getBountyShooter } from './bounty.ts'
import { canPardon, findReadyMayor, findSpiritCaller, getLynchVictimId } from './day.ts'
import { dealRoles } from './deal.ts'
import { addDeath, listDeaths, markDeath, scheduleWolfCubDeath, spreadDeaths, type DeathCauses } from './deaths.ts'
import { drawTargets, findTamed, getCurrentTurn, getOpeningStage, getRoleToAssign, isTameable } from './night.ts'
import { changeRole, clearWound, getNamedActor, getPlayer, isWolf, listHolders, listPlayers, updatePlayer } from './players.ts'
import { buildRelicOffer } from './relic.ts'
import { resolveNight } from './resolver.ts'
import { giveRole, passOnRoles, soberUp, swapRoles, wakeFangWolves } from './roleChanges.ts'
import type { RoleId } from './roles/roleIds.ts'
import { isSeatOrderAllowed } from './seats.ts'
import { getStandIn, redirectAim } from './standIn.ts'
import { buildTurns, getBonusTurn } from './turns.ts'
import type { ChosenSide, DayState, DeathCause, GameEvent, GameSetup, GameState, NightState, TamingDirection, TurnId } from './types.ts'
import { awaitsLastCouple, findWinner, settleWinner } from './win.ts'

export function createInitialState(setup: GameSetup): GameState {
  const dealt = setup.mode === 'no-card' ? dealRoles(setup) : new Map<string, RoleId>()
  const seated = [...setup.players].sort((first, second) => first.seat - second.seat)
  return {
    setup,
    phase: 'setup',
    round: 0,
    players: Object.fromEntries(
      seated.map(({ id, name }) => [id, { id, name, roleId: dealt.get(id) ?? null, life: 'alive', usedAbilities: [] }]),
    ),
    seatOrder: seated.map((player) => player.id),
    couples: [],
    pendingDeaths: [],
    heirsWaiting: [],
    pendingConversions: [],
    pendingSwap: null,
    pendingTamed: null,
    drainedId: null,
    wolvesSickRound: null,
    doubleLynchRound: null,
    doubleBiteRound: null,
    shotRound: null,
    hanged: [],
    relicOffer: null,
    notices: [],
    bonus: null,
    night: null,
    day: null,
    winner: null,
    status: 'active',
  }
}

export function replay(setup: GameSetup, events: readonly GameEvent[]): GameState {
  return events.reduce(applyEvent, createInitialState(setup))
}

export function applyEvent(state: GameState, event: GameEvent): GameState {
  switch (event.type) {
    case 'start_night':
      return startNight(state)
    case 'assign_role':
      return assignRole(state, event.data.roleId, event.targetIds)
    case 'night_action':
      return recordAction(state, event)
    case 'skip_action':
      return updateNight(state, { stage: 'done' })
    case 'next_turn':
      return openTurn(leaveGhostTurn(state), (state.night?.turnIndex ?? 0) + 1)
    case 'notice_done':
      return settleAfterNotice(state, closeNotice(state))
    case 'bonus_action':
      return settleBonus(state, event.data.turn, { ...applyMark(state, event.data.turn, event.actorIds, event.targetIds), bonus: null })
    case 'bonus_skip':
      return settleAfterNotice(state, { ...state, bonus: null })
    case 'resolve_night':
      return finishNight(state)
    case 'start_discussion':
      return updateDay(state, { step: 'discuss' })
    case 'start_vote':
      return updateDay(state, { step: 'vote' })
    case 'lynch':
      return lynch(state, event.targetIds[0], event.data, getNamedActor(state.setup, event))
    case 'spirit_reveal':
      return revealSpirit(state)
    case 'spirit_ask':
      return updateDay(state, { asked: { targetId: event.targetIds[0] ?? '', answer: event.data.answer } })
    case 'ghost_clue':
      return updateDay(state, { clue: event.data.clue })
    case 'bounty_shot':
      return shoot(state, event.targetIds[0], getNamedActor(state.setup, event))
    case 'relic_take':
      return takeRelic(state, event.targetIds[0])
    case 'relic_skip':
      return { ...state, relicOffer: null }
    case 'reorder_seats':
      return isSeatOrderAllowed(state, event.data.seatOrder) ? { ...state, seatOrder: event.data.seatOrder } : state
    case 'end_game':
      return { ...state, status: 'finished' }
    case 'cancel_game':
      return { ...state, status: 'cancelled' }
  }
}

function startNight(state: GameState): GameState {
  const { delayedBites, roleChangesAtNight } = state.setup
  let next: GameState = { ...state, phase: 'night', round: state.round + 1, day: null, drainedId: null, pendingConversions: [] }
  if (next.doubleBiteRound !== next.round) next = { ...next, doubleBiteRound: null }
  if (state.drainedId !== null) next = killDuringDay(next, state.drainedId, 'vampire', 'pending')
  if (delayedBites && state.pendingSwap) next = { ...swapRoles(next, state.pendingSwap), pendingSwap: null }
  next = tame(next)
  for (const id of state.pendingConversions) {
    const player = getPlayer(next, id)
    if (player.life === 'alive' && (!delayedBites || !isWolf(player))) next = giveRole(next, id, 'werewolf')
  }
  next = { ...passOnRoles(next, state.heirsWaiting), heirsWaiting: [] }
  if (!delayedBites && state.pendingSwap) {
    next = { ...swapRoles(next, state.pendingSwap), pendingSwap: null }
    if (!roleChangesAtNight) next = settleWinner(next)
  }
  if (!roleChangesAtNight || next.round > 1) next = soberUp(next)
  next = { ...next, notices: next.notices.filter(({ playerId }) => mayStillAct(next, playerId)) }
  if (roleChangesAtNight && next.round > 1) next = settleWinner(next)
  if (next.round > 1) next = wakeFangWolves(next)
  next = { ...next, relicOffer: buildRelicOffer(next), hanged: [] }
  const night: NightState = { turns: buildTurns(next), turnIndex: 0, stage: 'done', actions: {} }
  return openTurn({ ...next, night }, 0)
}

// online, someone who has died unannounced still plays the turn of a new role, since nobody has told them
function mayStillAct(state: GameState, id: string): boolean {
  const { life } = getPlayer(state, id)
  return life === 'alive' || (state.setup.online === true && life === 'pending')
}

// a tamed wolf who has died or stopped being a wolf keeps what they have
function tame(state: GameState): GameState {
  const id = state.pendingTamed
  if (id === null) return state
  const next = { ...state, pendingTamed: null }
  const player = getPlayer(next, id)
  if (player.life !== 'alive' || !isTameable(player)) return next
  return giveRole(next, id, player.roleId === 'werewolf' ? 'villager' : 'werewolf')
}

// the ghost dies once called, which sets off nothing at all
function leaveGhostTurn(state: GameState): GameState {
  if (getCurrentTurn(state)?.id !== 'ghost') return state
  return listHolders(state, ['ghost']).reduce((current, { id }) => markDeath(current, id, 'dead'), state)
}

function revealSpirit(state: GameState): GameState {
  const caller = findSpiritCaller(state)
  return caller ? updatePlayer(state, caller.id, { usedAbilities: [...caller.usedAbilities, 'spirit_caller'] }) : state
}

// the new role is used this very night, so the turns are worked out again
function takeRelic(state: GameState, fromId: string | undefined): GameState {
  const { relicOffer, night } = state
  const taken = relicOffer?.candidates.find((candidate) => candidate.fromId === fromId)
  if (!relicOffer?.playerId || !taken || !night) return state
  const next = wakeFangWolves({ ...giveRole(state, relicOffer.playerId, taken.roleId), relicOffer: null })
  return settleWinner(openTurn({ ...next, night: { ...night, turns: buildTurns(next) } }, 0))
}

function openTurn(state: GameState, turnIndex: number): GameState {
  const next = updateNight(state, { turnIndex })
  const turn = getCurrentTurn(next)
  return turn ? updateNight(next, { stage: getOpeningStage(next, turn) }) : next
}

function assignRole(state: GameState, roleId: RoleId, ids: string[]): GameState {
  const next = ids.reduce((current, id) => updatePlayer(current, id, { roleId }), state)
  const turn = getCurrentTurn(next)
  if (!turn) return next
  return updateNight(next, { stage: getRoleToAssign(next, turn) ? 'assign' : getOpeningStage(next, turn) })
}

function recordAction(state: GameState, event: Extract<GameEvent, { type: 'night_action' }>): GameState {
  if (!state.night) return state
  const { actorIds, data } = event
  const turn = getCurrentTurn(state)
  const targetIds = turn?.kind === 'draw' ? drawTargets(state, turn)
    : data.direction !== undefined ? listTamed(state, actorIds[0], data.direction)
    : event.targetIds
  const actions = { ...state.night.actions, [data.turn]: { ...data, actorIds, targetIds } }
  const next = applyMark(updateNight(state, { actions, stage: 'done' }), data.turn, actorIds, targetIds)
  return data.side === undefined ? next : takeSide(next, actorIds, data.side)
}

function listTamed(state: GameState, tamerId: string | undefined, direction: TamingDirection): string[] {
  const id = tamerId === undefined ? undefined : findTamed(state, tamerId, direction)
  return id === undefined ? [] : [id]
}

// the holder picks the side in person, so there is nothing to tell them later
function takeSide(state: GameState, actorIds: string[], side: ChosenSide): GameState {
  return actorIds.reduce((current, id) => changeRole(current, id, side === 'wolf' ? 'werewolf' : 'villager'), state)
}

// these choices already count on the night they are made
function applyMark(state: GameState, turn: TurnId, actorIds: string[], targetIds: string[]): GameState {
  const [actorId] = actorIds
  const [targetId] = targetIds
  if (actorId === undefined) return state
  if (turn === 'monk' && targetId !== undefined) return ward(state, targetId)
  if (turn === 'arsonist' && targetId !== undefined) return douse(state, targetId)
  if (turn === 'cupid') return { ...state, couples: [...state.couples, targetIds] }
  if (turn === 'hunter') {
    const marked = updatePlayer(state, actorId, { markedTarget: targetId })
    return updateNight(marked, { newMarks: [...(marked.night?.newMarks ?? []), actorId] })
  }
  if (turn === 'clone') return updatePlayer(state, actorId, { cloneTarget: targetId })
  if (turn === 'hoodlum') return updatePlayer(state, actorId, { hoodlumTargets: targetIds })
  if (turn === 'aura_seer' && targetId !== undefined) return rememberAura(state, actorId, targetId)
  return state
}

// the blessing also lifts whatever wound is still waiting
function ward(state: GameState, id: string): GameState {
  return updatePlayer(clearWound(state, id), id, { warded: true, rustRound: undefined })
}

function douse(state: GameState, targetId: string): GameState {
  const id = redirectAim(getStandIn(state), targetId)
  return id === undefined ? state : updatePlayer(state, id, { doused: true })
}

// a name already on the list only comes up again when a new cycle starts
function rememberAura(state: GameState, seerId: string, targetId: string): GameState {
  const seen = getPlayer(state, seerId).seenAuras ?? []
  return updatePlayer(state, seerId, { seenAuras: seen.includes(targetId) ? [targetId] : [...seen, targetId] })
}

function closeNotice(state: GameState): GameState {
  const [notice, ...notices] = state.notices
  const turn = notice && getBonusTurn(notice.roleId)
  if (!notice || !turn) return { ...state, notices, bonus: null }
  const { playerId } = notice
  return { ...state, notices, bonus: { playerId, turn: state.setup.online ? { ...turn, actorId: playerId } : turn } }
}

function settleAfterNotice(before: GameState, after: GameState): GameState {
  return awaitsLastCouple(before) ? settleWinner(after) : after
}

// a late hoodlum may pick two players whose deaths already hand over the win
function settleBonus(before: GameState, turn: TurnId, after: GameState): GameState {
  return turn === 'hoodlum' && !after.setup.online ? settleWinner(after) : settleAfterNotice(before, after)
}

function finishNight(state: GameState): GameState {
  const { state: resolved, deaths } = resolveNight(assignVillagers(state))
  const { sorcerer, old_hag: hag } = state.night?.actions ?? {}
  const standIn = getStandIn(state)
  const redirect = (ids: string[] = []) => ids.flatMap((id) => redirectAim(standIn, id) ?? [])
  const voteless = redirect(hag?.targetIds)
  const day: DayState = {
    step: 'announce',
    announced: deaths,
    muted: [...new Set([...redirect(sorcerer?.targetIds), ...voteless])],
    voteless,
    lynchesLeft: resolved.doubleLynchRound === state.round ? 2 : 1,
    lastLynch: null,
  }
  const settled = settleWinner({ ...resolved, phase: 'day', night: null, day })
  return state.setup.online && !settled.winner ? changeRolesAtDawn(settled) : settled
}

// online, everyone wakes up with their new role instead of getting it when the next night starts
function changeRolesAtDawn(state: GameState): GameState {
  const { pendingSwap, pendingConversions, heirsWaiting } = state
  let next: GameState = { ...state, pendingSwap: null, pendingConversions: [], heirsWaiting: [] }
  if (pendingSwap?.some((id) => getPlayer(state, id).life !== 'dead')) {
    next = updateDay(swapRoles(next, pendingSwap), { swapped: true })
  }
  next = tame(next)
  for (const id of pendingConversions) {
    const player = getPlayer(next, id)
    if (player.life === 'alive' && !isWolf(player)) next = giveRole(next, id, 'werewolf')
  }
  next = passOnRoles(next, heirsWaiting)
  return settleWinner({ ...next, notices: next.notices.filter(({ playerId }) => getPlayer(next, playerId).life === 'alive') })
}

// with cards, whoever nobody claimed by the end of night 1 holds a plain villager card
function assignVillagers(state: GameState): GameState {
  return listPlayers(state)
    .filter((player) => player.roleId === null)
    .reduce((current, player) => updatePlayer(current, player.id, { roleId: 'villager' }), state)
}

function lynch(state: GameState, chosenId: string | undefined, data: { tie?: boolean; pardon?: boolean } = {}, mayorId?: string): GameState {
  const targetId = getLynchVictimId(state, chosenId, data.tie)
  const lynchesLeft = (state.day?.lynchesLeft ?? 1) - 1
  const show = (next: GameState, spared = false, pardonedBy?: string) => updateDay(next, {
    step: 'result',
    lynchesLeft,
    lastLynch: { playerId: targetId ?? null, spared, pardonedBy, tie: data.tie },
  })
  if (targetId === undefined) return show(state)

  const { roleId, life, usedAbilities } = getPlayer(state, targetId)
  if (life === 'pending') return show(announceEarly(state, targetId))
  if (roleId === 'prince' && !usedAbilities.includes('prince')) {
    return show(updatePlayer(state, targetId, { usedAbilities: [...usedAbilities, 'prince'] }), true)
  }
  const mayor = data.pardon && canPardon(state, targetId, mayorId) ? findReadyMayor(state, mayorId) : undefined
  if (mayor) {
    const next = updatePlayer(state, mayor.id, { usedAbilities: [...mayor.usedAbilities, 'mayor'] })
    return { ...show(next, false, mayor.id), winner: findWinner(next) }
  }
  const next = killDuringDay(state, targetId, 'lynch', 'dead')
  const hanged = roleId === null ? next.hanged : [...next.hanged, { fromId: targetId, roleId }]
  return { ...show({ ...next, hanged, heirsWaiting: [...next.heirsWaiting, targetId] }), winner: findWinner(next, roleId === 'fool') }
}

// a wolf leaves the hunter the ammo; anyone else costs the role, after the shot has run its course
function shoot(state: GameState, targetId: string | undefined, shooterId?: string): GameState {
  const shooter = getBountyShooter(state, shooterId)
  if (!shooter || targetId === undefined || !canShootAt(state, targetId, shooterId)) return state
  const target = getPlayer(state, targetId)
  const hit = isWolf(target)
  let next = state.setup.online ? state : updatePlayer(state, shooter.id, { revealed: true })
  if (target.life === 'pending') {
    next = announceEarly(next, targetId)
  } else {
    next = killDuringDay(next, targetId, 'bounty', 'dead')
    next = { ...next, heirsWaiting: [...next.heirsWaiting, targetId] }
  }
  if (!hit) next = changeRole(next, shooter.id, 'villager')
  next = updateDay({ ...next, shotRound: state.round }, { lastShot: { shooterId: shooter.id, targetId, hit } })
  return settleWinner(next)
}

// already dead without anyone knowing, so the vote is wasted but the name comes out now
function announceEarly(state: GameState, id: string): GameState {
  const next = updatePlayer(state, id, { life: 'dead' })
  return {
    ...next,
    pendingDeaths: state.pendingDeaths.filter(({ playerId }) => playerId !== id),
    heirsWaiting: [...state.heirsWaiting, id],
  }
}

// whoever dies along with the victim is announced at the next dawn
function killDuringDay(state: GameState, id: string, cause: DeathCause, life: 'dead' | 'pending'): GameState {
  const causes: DeathCauses = new Map()
  addDeath(state, causes, id, cause)
  spreadDeaths(state, causes)
  const deaths = listDeaths(state, causes)
  const scheduled = scheduleWolfCubDeath(state, causes, state.phase === 'night' ? 'start_night' : 'day')
  const next = deaths.reduce(
    (current, { playerId }) => markDeath(current, playerId, playerId === id ? life : 'pending'),
    scheduled,
  )
  return {
    ...next,
    pendingDeaths: [...state.pendingDeaths, ...deaths.filter(({ playerId }) => playerId !== id || life === 'pending')],
  }
}

function updateNight(state: GameState, changes: Partial<NightState>): GameState {
  return state.night ? { ...state, night: { ...state.night, ...changes } } : state
}

function updateDay(state: GameState, changes: Partial<DayState>): GameState {
  return state.day ? { ...state, day: { ...state.day, ...changes } } : state
}
