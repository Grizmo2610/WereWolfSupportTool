import { getPlayer, isInPlay, isWolf, listHolders } from './players.ts'
import { getFaction, type RoleId } from './roles/roleIds.ts'
import type { GameState, NightTurn, PlayerState, TurnAction, TurnStage } from './types.ts'

export const POTION_SAVE = 'witch_save'
export const POTION_POISON = 'witch_poison'

const NIGHT_ORDER: readonly NightTurn[] = [
  { id: 'wolf_pack', roles: ['werewolf'] },
  { id: 'guard', roles: ['guard'] },
  { id: 'seer', roles: ['seer'] },
  { id: 'witch', roles: ['witch'] },
]

export type InvalidReason = 'dead' | 'wolf_teammate' | 'guarded_last_night' | 'guard_self'
export type SeerResult = 'wolf' | 'village' | 'neutral'

export function buildTurns(state: GameState): NightTurn[] {
  const inGame = (roleId: RoleId) => countInDeck(state, roleId) > 0 || listHolders(state, [roleId]).length > 0
  return NIGHT_ORDER.map((turn) => ({ ...turn, roles: turn.roles.filter(inGame) })).filter((turn) => turn.roles.length > 0)
}

export function countInDeck(state: GameState, roleId: RoleId): number {
  return state.setup.roleCounts[roleId] ?? 0
}

export function getCurrentTurn(state: GameState): NightTurn | undefined {
  return state.night?.turns[state.night.turnIndex]
}

export function getRoleToAssign(state: GameState, turn: NightTurn): RoleId | undefined {
  if (state.setup.mode !== 'with-card' || state.round !== 1) return undefined
  return turn.roles.find((roleId) => listHolders(state, [roleId]).length < countInDeck(state, roleId))
}

export function getActors(state: GameState, turn: NightTurn): PlayerState[] {
  return listHolders(state, turn.roles).filter((player) => isInPlay(player) && hasAbilityLeft(player))
}

export function isFakeTurn(state: GameState, turn: NightTurn): boolean {
  return getRoleToAssign(state, turn) === undefined && getActors(state, turn).length === 0
}

export function getOpeningStage(state: GameState, turn: NightTurn): TurnStage {
  if (getRoleToAssign(state, turn)) return 'assign'
  return isFakeTurn(state, turn) ? 'done' : 'act'
}

function hasAbilityLeft(player: PlayerState): boolean {
  if (player.roleId !== 'witch') return true
  return canUsePotion(player, POTION_SAVE) || canUsePotion(player, POTION_POISON)
}

export function canUsePotion(witch: PlayerState, potion: string): boolean {
  return !witch.usedAbilities.includes(potion)
}

export function getInvalidReason(state: GameState, turn: NightTurn, targetId: string): InvalidReason | undefined {
  const target = getPlayer(state, targetId)
  if (!isInPlay(target)) return 'dead'
  if (turn.id === 'wolf_pack' && isWolf(target)) return 'wolf_teammate'
  if (turn.id === 'guard') return getGuardProblem(state, turn, targetId)
  return undefined
}

function getGuardProblem(state: GameState, turn: NightTurn, targetId: string): InvalidReason | undefined {
  const guard = getActors(state, turn)[0]
  if (!guard) return undefined
  if (guard.id === targetId && !state.setup.options.guard_self) return 'guard_self'
  const { lastGuarded } = guard
  const repeated = lastGuarded?.targetId === targetId && lastGuarded.round === state.round - 1
  return repeated ? 'guarded_last_night' : undefined
}

export function getSeerResult(state: GameState, targetId: string): SeerResult {
  const { roleId } = getPlayer(state, targetId)
  if (roleId === null) return 'village'
  if (roleId === 'halfbreed') return 'wolf'
  const faction = getFaction(roleId)
  return faction === 'neutral' && !state.setup.options.seer_sees_neutral ? 'village' : faction
}

// the host may turn a result towards one player, so nothing private may share the screen with it
export function isResultShown(state: GameState): boolean {
  const turn = getCurrentTurn(state)
  return state.night?.stage === 'done' && turn?.id === 'seer' && state.night.actions.seer !== undefined
}

export function getWolfTarget(state: GameState): string | undefined {
  return state.night?.actions.wolf_pack?.targetIds[0]
}

export function isActionComplete(state: GameState, turn: NightTurn, action: Pick<TurnAction, 'targetIds' | 'save' | 'poison'>): boolean {
  if (turn.id !== 'witch') {
    const [targetId] = action.targetIds
    return action.targetIds.length === 1 && targetId !== undefined && !getInvalidReason(state, turn, targetId)
  }
  const count = Number(action.save !== undefined) + Number(action.poison !== undefined)
  return count === 1 || (count === 2 && state.setup.options.witch_two_potions)
}
