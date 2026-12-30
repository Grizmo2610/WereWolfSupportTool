import { addDeath, listDeaths, markDeath, scheduleWolfCubDeath, spreadDeaths, type DeathCauses } from './deaths.ts'
import {
  ALPHA_CONVERT, findReadyAlpha, findReadyRavenous, getTurnResult, POTION_POISON, POTION_SAVE, RAVENOUS_BITE,
} from './night.ts'
import { clearWound, getPlayer, isWolf, listPlayers, updatePlayer } from './players.ts'
import { giveRole, passOnRoles, swapRoles } from './roleChanges.ts'
import type { Death, GameState, NightState } from './types.ts'

type NightActions = NightState['actions']

interface BiteOutcome {
  killedId?: string
  convertedId?: string
  doomedId?: string
  doomedAs?: 'wolf'
}

interface NightOutcome {
  causes: DeathCauses
  bites: BiteOutcome[]
  convertedIds: string[]
  resolvedWounds: string[]
  gamblerRight: boolean
}

const DIRECT_KILLS = ['huntress', 'solo_killer'] as const

export function resolveNight(state: GameState): { state: GameState; deaths: Death[] } {
  const actions = state.night?.actions ?? {}
  const { causes, bites, convertedIds, resolvedWounds } = judgeNight(state, actions)
  const deaths = [...state.pendingDeaths, ...listDeaths(state, causes)]

  let next = rememberActions(spendAbilities(state, actions), actions)
  next = scheduleWolfCubDeath(next, causes, 'resolve_night')
  for (const id of resolvedWounds) next = clearWound(next, id)
  for (const { killedId, doomedId, doomedAs } of bites) {
    if (killedId !== undefined && causes.has(killedId) && getPlayer(state, killedId).roleId === 'plague_bearer') {
      next = { ...next, wolvesSickRound: state.round + 1 }
    }
    if (doomedId !== undefined) {
      next = updatePlayer(next, doomedId, doomedAs ? { doomedRound: state.round + 1, doomedAs } : { doomedRound: state.round + 1 })
    }
  }
  for (const { playerId } of deaths) next = markDeath(next, playerId, 'dead')
  const { roleChangesAtNight } = state.setup
  if (convertedIds.length > 0) {
    next = roleChangesAtNight
      ? { ...next, pendingConversions: convertedIds }
      : convertedIds.reduce((current, id) => giveRole(current, id, 'werewolf'), next)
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

function judgeNight(state: GameState, actions: NightActions, betId = actions.gambler?.targetIds[0]): NightOutcome {
  const savedId = actions.witch?.save
  const causes: DeathCauses = new Map()
  const bites = judgeBites(state, actions)
  const convertedIds: string[] = []
  const resolvedWounds: string[] = []
  for (const { convertedId, killedId } of bites) {
    if (convertedId !== undefined) convertedIds.push(convertedId)
    if (killedId !== undefined) addDeath(state, causes, killedId, 'wolf', savedId)
  }
  for (const { id, life, doomedRound, doomedAs } of listPlayers(state)) {
    if (doomedRound !== state.round) continue
    if (state.setup.delayedBites) {
      if (id === savedId) continue
      resolvedWounds.push(id)
      if (doomedAs === 'wolf') {
        if (life === 'alive') convertedIds.push(id)
        continue
      }
    }
    addDeath(state, causes, id, 'wolf', savedId)
  }
  if (actions.witch?.poison !== undefined) addDeath(state, causes, actions.witch.poison, 'poison', savedId)
  for (const turn of DIRECT_KILLS) {
    const targetId = actions[turn]?.targetIds[0]
    if (targetId !== undefined) addDeath(state, causes, targetId, turn, savedId)
  }
  const [gamblerId] = actions.gambler?.actorIds ?? []
  const gamblerRight = betId !== undefined && judgeGambler(state, actions, betId, convertedIds)
  if (gamblerId !== undefined && betId !== undefined) {
    addDeath(state, causes, gamblerRight ? betId : gamblerId, 'gambler', savedId)
  }
  spreadDeaths(state, causes, savedId)
  return { causes, bites, convertedIds: convertedIds.filter((id) => !causes.has(id)), resolvedWounds, gamblerRight }
}

function judgeGambler(state: GameState, actions: NightActions, betId: string, convertedIds: readonly string[]): boolean {
  if (isWolf(getPlayer(state, betId))) return true
  const actualActions = state.night?.actions
  // Older games judged the bet with the actual save even when checking whether the potion was spent.
  if (!state.setup.delayedBites && actualActions && actions !== actualActions) {
    return judgeBites(state, actualActions).some(({ convertedId }) => convertedId === betId)
  }
  return convertedIds.includes(betId)
}

export function isGamblerRight(state: GameState, betId: string): boolean {
  return judgeNight(state, state.night?.actions ?? {}, betId).gamblerRight
}

function judgeBites(state: GameState, actions: NightActions): BiteOutcome[] {
  const action = actions.wolf_pack
  const limit = state.doubleBiteRound === state.round ? 2 : 1
  if (!action) return []
  const targetIds = action.targetIds.slice(0, limit)
  // the extra bite comes last, so it is never the one the alpha converts
  if (action.extraBite !== undefined) targetIds.push(action.extraBite)
  return targetIds.map((id, index) => judgeBite(state, actions, id, index === 0 && action.convert === true))
}

function judgeBite(state: GameState, actions: NightActions, targetId: string, convert: boolean): BiteOutcome {
  if (targetId === actions.witch?.save || isProtected(state, actions, targetId)) return {}
  const target = getPlayer(state, targetId)
  if (target.life !== 'alive') return {}
  if (state.setup.delayedBites) {
    if (target.doomedRound !== undefined) return {}
    if (target.roleId === 'tough_youth' && convert) return { doomedId: targetId, doomedAs: 'wolf' }
  }
  if (convert || target.roleId === 'cursed') return { convertedId: targetId }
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
  if (actions.wolf_pack?.extraBite !== undefined) spend(findReadyRavenous(state)?.id, RAVENOUS_BITE)
  const trail = actions.trail_reader
  const reading = trail && getTurnResult(state, 'trail_reader', trail.targetIds)
  if (reading?.kind === 'has_wolf' && !reading.found) spend(trail?.actorIds[0], 'trail_reader')
  const { witch } = actions
  if (witch?.poison !== undefined) spend(witch.actorIds[0], POTION_POISON)
  if (witch?.save !== undefined && isSavePotionSpent(state, actions, witch.save)) {
    spend(witch.actorIds[0], POTION_SAVE)
    next = state.setup.delayedBites ? clearWound(next, witch.save) : updatePlayer(next, witch.save, { doomedRound: undefined })
  }
  return next
}

function isSavePotionSpent(state: GameState, actions: NightActions, savedId: string): boolean {
  if (state.setup.options.wasted_save_uses_potion || !actions.witch) return true
  const { causes, convertedIds, bites } = judgeNight(state, { ...actions, witch: { ...actions.witch, save: undefined } })
  return causes.has(savedId) || convertedIds.includes(savedId) || bites.some(({ doomedId }) => doomedId === savedId)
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
