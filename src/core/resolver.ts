import { addDeath, includesWolfCub, listDeaths, spreadDeaths, type DeathCauses } from './deaths.ts'
import { ALPHA_CONVERT, POTION_POISON, POTION_SAVE } from './night.ts'
import { getPlayer, isWolf, listPlayers, updatePlayer } from './players.ts'
import { giveRole, passOnRoles, swapRoles } from './roleChanges.ts'
import type { Death, GameState, NightState } from './types.ts'

type NightActions = NightState['actions']

interface NightOutcome {
  causes: DeathCauses
  convertedId?: string
  doomedId?: string
}

const DIRECT_KILLS = ['huntress', 'solo_killer'] as const

export function resolveNight(state: GameState): { state: GameState; deaths: Death[] } {
  const actions = state.night?.actions ?? {}
  const { causes, convertedId, doomedId } = judgeNight(state, actions)
  const deaths = [...state.pendingDeaths, ...listDeaths(causes)]

  let next = rememberActions(spendAbilities(state, actions), actions)
  if (includesWolfCub(state, causes)) next = { ...next, doubleLynchRound: state.round }
  if ([...causes].some(([id, cause]) => cause === 'wolf' && getPlayer(state, id).roleId === 'plague_bearer')) {
    next = { ...next, wolvesSickRound: state.round + 1 }
  }
  if (doomedId !== undefined) next = updatePlayer(next, doomedId, { doomedRound: state.round + 1 })
  for (const { playerId } of deaths) next = updatePlayer(next, playerId, { life: 'dead' })
  if (convertedId !== undefined && !causes.has(convertedId)) next = giveRole(next, convertedId, 'werewolf')

  // whoever died during the day passes the role on only when the next night starts
  next = { ...next, heirsWaiting: state.pendingDeaths.map(({ playerId }) => playerId), pendingDeaths: [] }
  next = passOnRoles(next, [...causes.keys()])
  const swap = actions.saboteur?.targetIds
  if (swap) next = state.setup.options.announce_saboteur ? { ...next, pendingSwap: swap } : swapRoles(next, swap)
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
    addDeath(state, causes, isWolf(getPlayer(state, betId)) ? betId : gamblerId, 'gambler', savedId)
  }
  spreadDeaths(state, causes, savedId)
  return { causes, convertedId: bite.convertedId, doomedId: bite.doomedId }
}

function judgeBite(state: GameState, actions: NightActions, savedId: string | undefined) {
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
  if (actions.wolf_pack?.convert) spend(listPlayers(state).find((player) => player.roleId === 'alpha_wolf')?.id, ALPHA_CONVERT)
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
  const [guardId] = actions.guard?.actorIds ?? []
  const [guardedId] = actions.guard?.targetIds ?? []
  const [blessedId] = actions.priest?.targetIds ?? []
  const [recruitId] = actions.cult_leader?.targetIds ?? []
  if (guardId !== undefined && guardedId !== undefined) {
    next = updatePlayer(next, guardId, { lastGuarded: { targetId: guardedId, round: state.round } })
  }
  if (blessedId !== undefined) next = updatePlayer(next, blessedId, { blessed: true })
  if (recruitId !== undefined) next = updatePlayer(next, recruitId, { inCult: true })
  return { ...next, drainedId: actions.vampire?.targetIds[0] ?? null }
}
