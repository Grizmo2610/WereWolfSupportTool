import { addDeath, addNightDeath, listDeaths, markDeath, scheduleWolfCubDeath, spreadDeaths, type DeathCauses } from './deaths.ts'
import {
  ALPHA_CONVERT, canUsePotion, findReadyAlpha, findReadyRavenous, getTurnResult, POTION_POISON, POTION_SAVE, RAVENOUS_BITE,
} from './night.ts'
import { clearWound, getPlayer, isUnknownToPack, isWolf, listPlayers, updatePlayer } from './players.ts'
import { giveRole, passOnRoles, swapRoles } from './roleChanges.ts'
import { randomFraction } from './random.ts'
import { findLivingFrom } from './seats.ts'
import { getStandIn, redirectAim, type StandIn } from './standIn.ts'
import type { Death, DeathCause, GameState, NightState } from './types.ts'

type NightActions = NightState['actions']

interface BiteOutcome {
  killedId?: string
  convertedId?: string
  doomedId?: string
  doomedAs?: 'wolf'
  // how a death is reported when the bite is not the pack's
  cause?: 'silver_wolf'
}

interface NightOutcome {
  causes: DeathCauses
  bites: BiteOutcome[]
  convertedIds: string[]
  resolvedWounds: string[]
  gamblerRight: boolean
}

const DIRECT_KILLS = ['huntress', 'solo_killer'] as const

// the chance of dying of old age, by night
const OLD_AGE_CHANCES: Readonly<Record<number, number>> = { 3: 0.1, 4: 0.2, 5: 0.35, 6: 0.55, 7: 0.75 }
const OLD_AGE_CERTAIN_ROUND = 8

export function resolveNight(before: GameState): { state: GameState; deaths: Death[] } {
  const state = moveNewMarks(before)
  const standIn = getStandIn(state)
  const actions = state.night?.actions ?? {}
  const { causes, bites, convertedIds, resolvedWounds } = judgeNight(state, actions)
  const deaths = [...state.pendingDeaths, ...listDeaths(state, causes)]

  let next = rememberActions(spendAbilities(state, actions), actions, standIn)
  next = scheduleWolfCubDeath(next, causes, 'resolve_night')
  for (const id of resolvedWounds) next = clearWound(next, id)
  for (const { killedId, doomedId, doomedAs } of bites) {
    if (killedId !== undefined && causes.has(killedId) && getPlayer(state, killedId).roleId === 'plague_bearer') {
      next = { ...next, wolvesSickRound: state.round + 1 }
    }
    if (doomedId !== undefined) {
      // a later plain bite replaces a turning wound, as death beats conversion
      next = updatePlayer(next, doomedId, { doomedRound: state.round + 1, doomedAs })
    }
  }
  for (const { playerId } of deaths) next = markDeath(next, playerId, 'dead')
  // a rust wound that came due has either killed or been cured by the save potion
  for (const { id, rustRound } of listPlayers(next)) {
    if (rustRound === state.round) next = updatePlayer(next, id, { rustRound: undefined })
  }
  next = woundWolves(next, state, bites, causes)
  if (actions.arsonist?.burn) {
    for (const { id } of listPlayers(next)) next = updatePlayer(next, id, { doused: undefined })
  }
  next = { ...next, pendingTamed: actions.tamer?.targetIds[0] ?? null }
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
  const swap = redirectSwap(standIn, actions.saboteur?.targetIds)
  if (swap) next = roleChangesAtNight || state.setup.options.announce_saboteur
    ? { ...next, pendingSwap: swap }
    : swapRoles(next, swap)
  return { state: next, deaths }
}

function judgeNight(state: GameState, actions: NightActions, betId = actions.gambler?.targetIds[0]): NightOutcome {
  const savedId = actions.witch?.save
  const standIn = getStandIn(state, actions)
  const causes: DeathCauses = new Map()
  const bites = judgeBites(state, actions)
  const convertedIds: string[] = []
  const resolvedWounds: string[] = []
  for (const { convertedId, killedId, cause } of bites) {
    if (convertedId !== undefined && !convertedIds.includes(convertedId)) convertedIds.push(convertedId)
    // the save and protection were judged on the player the wolves chose
    if (killedId !== undefined) addDeath(state, causes, killedId, cause ?? 'wolf')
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
  for (const { id, rustRound } of listPlayers(state)) {
    if (rustRound === state.round) addDeath(state, causes, id, 'rust', savedId)
  }
  // nobody can take over old age, and only the save potion holds it off for a night
  for (const { id, roleId } of listPlayers(state)) {
    if (roleId === 'old_man' && diesOfOldAge(state, id)) addDeath(state, causes, id, 'old_age', savedId)
  }
  const attack = (id: string, cause: DeathCause) => {
    if (id !== standIn?.actorId) addNightDeath(state, causes, id, cause, savedId, standIn)
  }
  if (actions.witch?.poison !== undefined) attack(actions.witch.poison, 'poison')
  for (const turn of DIRECT_KILLS) {
    const targetId = actions[turn]?.targetIds[0]
    if (targetId !== undefined) attack(targetId, turn)
  }
  if (actions.arsonist?.burn) burnDoused(state, causes, savedId, standIn)
  const [gamblerId] = actions.gambler?.actorIds ?? []
  const gamblerRight = betId !== undefined && judgeGambler(state, actions, betId, convertedIds)
  if (gamblerId !== undefined && betId !== undefined) {
    if (gamblerRight) attack(betId, 'gambler')
    else addNightDeath(state, causes, gamblerId, 'gambler', savedId, standIn)
  }
  spreadDeaths(state, causes, savedId, standIn)
  return { causes, bites, convertedIds: convertedIds.filter((id) => !causes.has(id)), resolvedWounds, gamblerRight }
}

// petrol on the chosen one burns the stand-in, who also still burns for petrol of their own
function burnDoused(state: GameState, causes: DeathCauses, savedId: string | undefined, standIn: StandIn | undefined) {
  for (const { id, doused } of listPlayers(state)) {
    if (!doused) continue
    if (id === standIn?.targetId) addNightDeath(state, causes, id, 'fire', savedId, standIn)
    else addDeath(state, causes, id, 'fire', savedId)
  }
}

function diesOfOldAge(state: GameState, id: string): boolean {
  const chance = state.round >= OLD_AGE_CERTAIN_ROUND ? 1 : OLD_AGE_CHANCES[state.round] ?? 0
  return randomFraction(state.setup.seed, state.round, `old_age:${id}`) < chance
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
  const targetIds = action?.targetIds.slice(0, limit) ?? []
  // the extra bite comes last, so it is never the one the alpha converts
  if (action?.extraBite !== undefined) targetIds.push(action.extraBite)
  const bites = targetIds.map((id, index) => isUnknownToPack(state, getPlayer(state, id))
    ? {}
    : judgeBite(state, actions, id, index === 0 && action?.convert === true))
  const [huntedId] = actions.silver_wolf?.targetIds ?? []
  if (huntedId !== undefined) bites.push({ ...judgeBite(state, actions, huntedId, false), cause: 'silver_wolf' })
  return bites
}

function judgeBite(state: GameState, actions: NightActions, targetId: string, convert: boolean): BiteOutcome {
  if (targetId === actions.witch?.save || isProtected(state, actions, targetId)) return {}
  // the chosen player's role decides what the bite does, even when the stand-in takes it
  const target = getPlayer(state, targetId)
  if (target.roleId === 'solo_killer' && state.setup.options.killer_wolf_immune) return {}
  const victimId = redirectAim(getStandIn(state, actions), targetId)
  // a blessed stand-in is not hurt by the bite it takes
  if (target.life !== 'alive' || victimId === undefined || getPlayer(state, victimId).warded) return {}
  if (state.setup.delayedBites) {
    if (getPlayer(state, victimId).doomedRound !== undefined) return {}
    if (target.roleId === 'tough_youth' && convert) return { doomedId: victimId, doomedAs: 'wolf' }
  }
  if (convert || target.roleId === 'cursed') return { convertedId: victimId }
  if (target.roleId === 'tough_youth') return { doomedId: victimId }
  return { killedId: victimId }
}

function isProtected(state: GameState, actions: NightActions, id: string): boolean {
  return actions.guard?.targetIds[0] === id || actions.priest?.targetIds[0] === id ||
    getPlayer(state, id).blessed === true || getPlayer(state, id).warded === true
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
  const spendPotion = (potion: string) => {
    const holders = state.setup.online
      ? witch?.actorIds.filter((id) => canUsePotion(getPlayer(state, id), potion))
      : witch?.actorIds.slice(0, 1)
    holders?.forEach((id) => spend(id, potion))
  }
  if (witch?.poison !== undefined) spendPotion(POTION_POISON)
  if (witch?.save !== undefined && isSavePotionSpent(state, actions, witch.save)) {
    spendPotion(POTION_SAVE)
    next = state.setup.delayedBites ? clearWound(next, witch.save) : updatePlayer(next, witch.save, { doomedRound: undefined })
  }
  return next
}

function isSavePotionSpent(state: GameState, actions: NightActions, savedId: string): boolean {
  if (state.setup.options.wasted_save_uses_potion || !actions.witch) return true
  const unsaved = judgeNight(state, { ...actions, witch: { ...actions.witch, save: undefined } })
  const standIn = getStandIn(state, actions)
  // with a stand-in the save may matter to someone else, or not at all, so compare both nights
  if (standIn && (savedId === standIn.actorId || savedId === standIn.targetId)) {
    return describeOutcome(judgeNight(state, actions)) !== describeOutcome(unsaved)
  }
  const { causes, convertedIds, bites } = unsaved
  return causes.has(savedId) || convertedIds.includes(savedId) || bites.some(({ doomedId }) => doomedId === savedId)
}

function describeOutcome({ causes, convertedIds, bites }: NightOutcome): string {
  const doomedIds = bites.flatMap(({ doomedId }) => doomedId ?? [])
  return JSON.stringify([[...causes.keys()].sort(), [...convertedIds].sort(), doomedIds.sort()])
}

// a mark placed tonight on the chosen player stays on the stand-in
function moveNewMarks(state: GameState): GameState {
  const standIn = getStandIn(state)
  if (!standIn) return state
  return (state.night?.newMarks ?? [])
    .filter((id) => getPlayer(state, id).markedTarget === standIn.targetId)
    .reduce((current, id) => updatePlayer(current, id, { markedTarget: standIn.actorId }), state)
}

// the first living wolf counting seats downwards from a guard the pack has bitten to death
function woundWolves(next: GameState, before: GameState, bites: readonly BiteOutcome[], causes: DeathCauses): GameState {
  return bites.reduce((current, { killedId }) => {
    if (killedId === undefined || !causes.has(killedId) || getPlayer(before, killedId).roleId !== 'rust_guard') return current
    const wolfId = findLivingFrom(current.seatOrder, killedId, -1, (id) => {
      const player = getPlayer(current, id)
      return player.life === 'alive' && isWolf(player)
    })
    // a blessed wolf is the one reached, and takes no wound
    return wolfId === undefined || getPlayer(current, wolfId).warded ? current : updatePlayer(current, wolfId, { rustRound: before.round + 1 })
  }, next)
}

// a swap that reaches the stand-in itself does not happen
function redirectSwap(standIn: StandIn | undefined, pair: string[] | undefined): string[] | undefined {
  const moved = pair?.flatMap((id) => redirectAim(standIn, id) ?? [])
  return moved && moved.length === pair?.length && new Set(moved).size === moved.length ? moved : undefined
}

function rememberActions(state: GameState, actions: NightActions, standIn: StandIn | undefined): GameState {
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
  const convertId = recruitId === undefined ? undefined : redirectAim(standIn, recruitId)
  if (convertId !== undefined) next = updatePlayer(next, convertId, { inCult: true })
  const [chosenId] = actions.stand_in?.targetIds ?? []
  if (chosenId !== undefined) {
    for (const id of actions.stand_in?.actorIds ?? []) {
      next = updatePlayer(next, id, { lastStoodFor: { targetId: chosenId, round: state.round } })
    }
  }
  const [drainId] = actions.vampire?.targetIds ?? []
  return { ...next, drainedId: (drainId === undefined ? undefined : redirectAim(standIn, drainId)) ?? null }
}
