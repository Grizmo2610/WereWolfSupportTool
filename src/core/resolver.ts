import { addDeath, includesWolfCub, listDeaths, spreadDeaths, type DeathCauses } from './deaths.ts'
import { ALPHA_CONVERT, findReadyAlpha, POTION_POISON, POTION_SAVE } from './night.ts'
import { getPlayer, isWolf, listPlayers, updatePlayer } from './players.ts'
import { giveRole, passOnRoles, swapRoles } from './roleChanges.ts'
import type { Death, GameState, NightState } from './types.ts'

type NightActions = NightState['actions']

interface NightOutcome {
  causes: DeathCauses
  killedId?: string
  convertedId?: string
  doomedId?: string
}

const DIRECT_KILLS = ['huntress', 'solo_killer'] as const

export function resolveNight(state: GameState): { state: GameState; deaths: Death[] } {
  const actions = state.night?.actions ?? {}
  const { causes, killedId, convertedId, doomedId } = judgeNight(state, actions)
  const deaths = [...state.pendingDeaths, ...listDeaths(state, causes)]

  let next = rememberActions(spendAbilities(state, actions), actions)
  if (includesWolfCub(state, causes)) next = { ...next, doubleLynchRound: state.round }
  if (killedId !== undefined && causes.has(killedId) && getPlayer(state, killedId).roleId === 'plague_bearer') {
    next = { ...next, wolvesSickRound: state.round + 1 }
  }
  if (doomedId !== undefined) next = updatePlayer(next, doomedId, { doomedRound: state.round + 1 })
  for (const { playerId } of deaths) next = updatePlayer(next, playerId, { life: 'dead' })
  const { roleChangesAtNight } = state.setup
  if (convertedId !== undefined && !causes.has(convertedId)) {
    next = roleChangesAtNight ? { ...next, pendingConversion: convertedId } : giveRole(next, convertedId, 'werewolf')
  }

  // whoever died during the day passes the role on only when the next night starts
  next = { ...next, heirsWaiting: state.pendingDeaths.map(({ playerId }) => playerId), pendingDeaths: [] }
  next = roleChangesAtNight
    ? { ...next, heirsWaiting: [...new Set([...causes.keys(), ...next.heirsWaiting])] }
    : passOnRoles(next, [...causes.keys()])
  const swap = actions.saboteur?.targetIds
  if (swap) next = roleChangesAtNight || state.setup.options.announce_saboteur
    ? { ...next, pendingSwap: swap }
    : swapRoles(next, swap)
  return { state: next, deaths }
}

function judgeNight(state: GameState, actions: NightActions): NightOutcome {
  const savedId = actions.witch?.save
  const causes: DeathCauses = new Map()
  const bite = judgeBite(state, actions, savedId)
  if (bite.killedId !== undefined) addDeath(state, causes, bite.killedId, 'wolf', savedId)
  for (const { id, doomedRound } of listPlayers(state)) {
    if (doomedRound === state.round) addDeath(state, causes, id, 'wolf', savedId)
  }
  if (actions.witch?.poison !== undefined) addDeath(state, causes, actions.witch.poison, 'poison', savedId)
  for (const turn of DIRECT_KILLS) {
    const targetId = actions[turn]?.targetIds[0]
    if (targetId !== undefined) addDeath(state, causes, targetId, turn, savedId)
  }
  const [gamblerId] = actions.gambler?.actorIds ?? []
  const [betId] = actions.gambler?.targetIds ?? []
  if (gamblerId !== undefined && betId !== undefined) {
    addDeath(state, causes, isGamblerRight(state, betId) ? betId : gamblerId, 'gambler', savedId)
  }
  spreadDeaths(state, causes, savedId)
  return { causes, ...bite }
}

// the bite comes first, so whoever it turns into a wolf already counts as one
export function isGamblerRight(state: GameState, betId: string): boolean {
  const actions = state.night?.actions ?? {}
  return isWolf(getPlayer(state, betId)) || judgeBite(state, actions, actions.witch?.save).convertedId === betId
}

function judgeBite(state: GameState, actions: NightActions, savedId: string | undefined): Omit<NightOutcome, 'causes'> {
  const action = actions.wolf_pack
  const targetId = action?.targetIds[0]
  if (!action || targetId === undefined || targetId === savedId || isProtected(state, actions, targetId)) return {}
  const target = getPlayer(state, targetId)
  if (target.life !== 'alive') return {}
  if (action.convert || target.roleId === 'cursed') return { convertedId: targetId }
  if (target.roleId === 'tough_youth') return { doomedId: targetId }
  return { killedId: targetId }
}

function isProtected(state: GameState, actions: NightActions, id: string): boolean {
  return actions.guard?.targetIds[0] === id || actions.priest?.targetIds[0] === id || getPlayer(state, id).blessed === true
}

function spendAbilities(state: GameState, actions: NightActions): GameState {
  let next = state
  const spend = (id: string | undefined, ...abilities: string[]) => {
    if (id !== undefined) next = updatePlayer(next, id, { usedAbilities: [...getPlayer(next, id).usedAbilities, ...abilities] })
  }

  for (const turn of state.night?.turns ?? []) {
    if (turn.oncePerGame) spend(actions[turn.id]?.actorIds[0], turn.id)
  }
  if (actions.wolf_pack?.convert) spend(findReadyAlpha(state)?.id, ALPHA_CONVERT)
  const { witch } = actions
  if (witch?.poison !== undefined) spend(witch.actorIds[0], POTION_POISON)
  if (witch?.save !== undefined && isSavePotionSpent(state, actions, witch.save)) {
    spend(witch.actorIds[0], POTION_SAVE)
    next = updatePlayer(next, witch.save, { doomedRound: undefined })
  }
  return next
}

function isSavePotionSpent(state: GameState, actions: NightActions, savedId: string): boolean {
  if (state.setup.options.wasted_save_uses_potion || !actions.witch) return true
  const { causes, convertedId, doomedId } = judgeNight(state, { ...actions, witch: { ...actions.witch, save: undefined } })
  return causes.has(savedId) || convertedId === savedId || doomedId === savedId
}

function rememberActions(state: GameState, actions: NightActions): GameState {
  let next = state
  const [guardedId] = actions.guard?.targetIds ?? []
  const [blessedId] = actions.priest?.targetIds ?? []
  const [recruitId] = actions.cult_leader?.targetIds ?? []
  if (guardedId !== undefined) {
    for (const id of actions.guard?.actorIds ?? []) {
      next = updatePlayer(next, id, { lastGuarded: { targetId: guardedId, round: state.round } })
    }
  }
  if (blessedId !== undefined) next = updatePlayer(next, blessedId, { blessed: true })
  if (recruitId !== undefined) next = updatePlayer(next, recruitId, { inCult: true })
  return { ...next, drainedId: actions.vampire?.targetIds[0] ?? null }
}
