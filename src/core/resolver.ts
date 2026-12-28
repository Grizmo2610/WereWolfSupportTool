import { POTION_POISON, POTION_SAVE } from './night.ts'
import { getPlayer, updatePlayer } from './players.ts'
import type { Death, GameState, NightState } from './types.ts'

type NightActions = NightState['actions']

export function resolveNight(state: GameState): { state: GameState; deaths: Death[] } {
  const actions = state.night?.actions ?? {}
  const deaths = collectDeaths(actions)
  let next = spendPotions(state, actions)
  next = rememberGuarded(next, actions)
  for (const { playerId } of deaths) next = updatePlayer(next, playerId, { life: 'dead' })
  return { state: next, deaths }
}

function collectDeaths(actions: NightActions): Death[] {
  const wolfTarget = actions.wolf_pack?.targetIds[0]
  const poisoned = actions.witch?.poison
  const deaths: Death[] = []

  if (wolfTarget !== undefined && wolfTarget !== actions.guard?.targetIds[0]) {
    deaths.push({ playerId: wolfTarget, cause: 'wolf' })
  }
  if (poisoned !== undefined && !deaths.some((death) => death.playerId === poisoned)) {
    deaths.push({ playerId: poisoned, cause: 'poison' })
  }
  return deaths.filter((death) => death.playerId !== actions.witch?.save)
}

function spendPotions(state: GameState, actions: NightActions): GameState {
  const action = actions.witch
  const witchId = action?.actorIds[0]
  if (!action || witchId === undefined) return state

  const spent: string[] = []
  if (action.poison !== undefined) spent.push(POTION_POISON)
  if (action.save !== undefined && isSavePotionSpent(state, actions, action.save)) spent.push(POTION_SAVE)
  return updatePlayer(state, witchId, { usedAbilities: [...getPlayer(state, witchId).usedAbilities, ...spent] })
}

function isSavePotionSpent(state: GameState, actions: NightActions, savedId: string): boolean {
  if (state.setup.options.wasted_save_uses_potion || !actions.witch) return true
  const withoutSave = { ...actions, witch: { ...actions.witch, save: undefined } }
  return collectDeaths(withoutSave).some((death) => death.playerId === savedId)
}

function rememberGuarded(state: GameState, actions: NightActions): GameState {
  const guardId = actions.guard?.actorIds[0]
  const targetId = actions.guard?.targetIds[0]
  if (guardId === undefined || targetId === undefined) return state
  return updatePlayer(state, guardId, { lastGuarded: { targetId, round: state.round } })
}
