import { getPlayer, isInPlay, isSleepingFang, isUnknownToPack, isWolf, listHolders, listPlayers, winsWithWolves } from './players.ts'
import { pickRandom } from './random.ts'
import { getFaction, type RoleId } from './roles/roleIds.ts'
import { findLivingFrom, getNeighbors } from './seats.ts'
import { countInDeck } from './turns.ts'
import type { GameState, NightTurn, PlayerState, TamingDirection, TurnAction, TurnId, TurnStage } from './types.ts'

export const POTION_SAVE = 'witch_save'
export const POTION_POISON = 'witch_poison'
export const ALPHA_CONVERT = 'alpha_convert'
export const RAVENOUS_BITE = 'ravenous_bite'

export type InvalidReason = 'dead' | 'wolf_teammate' | 'guarded_last_night' | 'guard_self' | 'self' |
  'seer_self' | 'witch_poison_self' | 'in_couple' | 'in_cult' | 'no_three' | 'stood_last_night' | 'doused'
export type Potion = 'save' | 'poison'
export type SeerResult = 'wolf' | 'village' | 'neutral'
export type TurnResult =
  | { kind: 'side'; side: SeerResult }
  | { kind: 'role'; roleId: RoleId }
  | { kind: 'same_side'; same: boolean }
  | { kind: 'has_wolf'; found: boolean }
  | { kind: 'wolf_name' }
  | { kind: 'aura' }

const NOT_SELF: ReadonlySet<TurnId> = new Set<TurnId>(['stand_in', 'silver_wolf', 'clone', 'hunter', 'huntress', 'solo_killer', 'vampire', 'cult_leader', 'saboteur', 'hoodlum', 'arsonist'])

export function getCurrentTurn(state: GameState): NightTurn | undefined {
  return state.night?.turns[state.night.turnIndex]
}

export function getRoleToAssign(state: GameState, turn: NightTurn): RoleId | undefined {
  if (state.setup.mode !== 'with-card' || state.round !== 1) return undefined
  // counted by the card dealt, since the trained wolf may already have become a werewolf
  const cards = listPlayers(state).map((player) => player.previousRoles?.[0] ?? player.roleId)
  return turn.roles.find((roleId) => cards.filter((card) => card === roleId).length < countInDeck(state, roleId))
}

export function getActors(state: GameState, turn: NightTurn): PlayerState[] {
  return listHolders(state, turn.roles).filter((player) =>
    isInPlay(player) && (turn.actorId === undefined || player.id === turn.actorId) && !(turn.id === 'wolf_pack' && isSleepingFang(state, player)) && canAct(player, turn))
}

function canAct(player: PlayerState, turn: NightTurn): boolean {
  if (turn.id === 'witch') return canUsePotion(player, POTION_SAVE) || canUsePotion(player, POTION_POISON)
  if (turn.id === 'wolf_pack') return player.roleId !== 'vegetarian_wolf'
  // covers once-per-game turns and the trail reader, who loses the skill on an empty reading
  return !player.usedAbilities.includes(turn.id)
}

export function isPackSick(state: GameState, turn: NightTurn): boolean {
  return (turn.id === 'wolf_pack' || turn.id === 'silver_wolf') && state.wolvesSickRound === state.round
}

export function isFakeTurn(state: GameState, turn: NightTurn): boolean {
  // the trained wolf gives up the role by acting, which must not turn the call into a fake one
  if (state.night?.actions[turn.id]) return false
  return getRoleToAssign(state, turn) === undefined && getActors(state, turn).length === 0
}

export function getOpeningStage(state: GameState, turn: NightTurn): TurnStage {
  if (getRoleToAssign(state, turn)) return 'assign'
  const nothingToDo = turn.kind === 'assign' || turn.kind === 'meet' || isPackSick(state, turn) || isFakeTurn(state, turn)
  return nothingToDo ? 'done' : 'act'
}

// online every witch shares the turn, while a host only ever deals with the first one
function listPotionHolders(state: GameState, turn: NightTurn): PlayerState[] {
  const witches = getActors(state, turn)
  return state.setup.online ? witches : witches.slice(0, 1)
}

export function canUsePotion(witch: PlayerState, potion: string): boolean {
  return !witch.usedAbilities.includes(potion)
}

export function canConvert(state: GameState, turn: NightTurn): boolean {
  return turn.id === 'wolf_pack' && findReadyAlpha(state) !== undefined
}

export function findReadyAlpha(state: GameState): PlayerState | undefined {
  return listHolders(state, ['alpha_wolf']).find((player) => isInPlay(player) && !player.usedAbilities.includes(ALPHA_CONVERT))
}

export function canExtraBite(state: GameState, turn: NightTurn): boolean {
  return turn.id === 'wolf_pack' && !isPackSick(state, turn) && findReadyRavenous(state) !== undefined
}

export function findReadyRavenous(state: GameState): PlayerState | undefined {
  return listHolders(state, ['ravenous_wolf'])
    .find((player) => isInPlay(player) && !player.usedAbilities.includes(RAVENOUS_BITE))
}

export function getInvalidReason(state: GameState, turn: NightTurn, targetId: string, potion?: Potion): InvalidReason | undefined {
  const target = state.players[targetId]
  if (!target || !isInPlay(target)) return 'dead'
  // the hoodlum's targets must really be alive, or an unannounced death would count at once
  // (online the choice stands, since refusing it would give that death away)
  if (turn.id === 'hoodlum' && target.life !== 'alive' && !state.setup.online) return 'dead'
  if (turn.id === 'seer' || turn.id === 'mystic_seer' || turn.id === 'wolf_seer') {
    if (getActors(state, turn).some(({ id }) => id === targetId)) return 'seer_self'
  }
  if (turn.kind === 'witch' && potion === 'poison' && listPotionHolders(state, turn).some(({ id }) => id === targetId)) return 'witch_poison_self'
  if (NOT_SELF.has(turn.id) && getActors(state, turn).some((actor) => actor.id === targetId)) return 'self'
  if (turn.id === 'wolf_pack' && isWolf(target) && !isUnknownToPack(state, target)) return 'wolf_teammate'
  if (turn.id === 'trail_reader' && getTrailGroup(state, targetId).length < 3) return 'no_three'
  if (turn.id === 'stand_in' && stoodForLastNight(state, turn, targetId)) return 'stood_last_night'
  if (turn.id === 'guard') return getGuardProblem(state, turn, targetId)
  if (turn.id === 'cupid' && state.couples.some((couple) => couple.includes(targetId))) return 'in_couple'
  if (turn.id === 'cult_leader' && target.inCult) return 'in_cult'
  if (turn.id === 'arsonist' && target.doused) return 'doused'
  return undefined
}

export function listDoused(state: GameState): PlayerState[] {
  return listPlayers(state).filter((player) => player.doused && isInPlay(player))
}

// the nearest living wolf that way; the medium is passed over
export function findTamed(state: GameState, tamerId: string, direction: TamingDirection): string | undefined {
  return findLivingFrom(state.seatOrder, tamerId, direction === 'left' ? -1 : 1, (id) => {
    const player = getPlayer(state, id)
    return player.life === 'alive' && isTameable(player)
  })
}

export function isTameable(player: PlayerState): boolean {
  return isWolf(player) && player.roleId !== 'medium'
}

function stoodForLastNight(state: GameState, turn: NightTurn, targetId: string): boolean {
  return getActors(state, turn).some(({ lastStoodFor }) =>
    lastStoodFor?.targetId === targetId && lastStoodFor.round === state.round - 1)
}

function getGuardProblem(state: GameState, turn: NightTurn, targetId: string): InvalidReason | undefined {
  const guards = getActors(state, turn)
  if (!state.setup.options.guard_self && guards.some((guard) => guard.id === targetId)) return 'guard_self'
  const repeated = guards.some(({ lastGuarded }) =>
    lastGuarded?.targetId === targetId && lastGuarded.round === state.round - 1)
  return repeated ? 'guarded_last_night' : undefined
}

export function hasEnoughTargets(state: GameState, turn: NightTurn): boolean {
  return listPlayers(state).filter((player) => !getInvalidReason(state, turn, player.id)).length >= (turn.minTargetCount ?? turn.targetCount)
}

export function isActionComplete(state: GameState, turn: NightTurn, action: Pick<TurnAction, 'targetIds' | 'save' | 'poison' | 'extraBite' | 'side' | 'burn' | 'direction'>): boolean {
  if (turn.kind === 'direction') return action.targetIds.length === 0 && action.direction !== undefined
  if (action.burn) return turn.kind === 'arson' && action.targetIds.length === 0 && listDoused(state).length > 0
  if (turn.kind === 'side') return action.targetIds.length === 0 && action.side !== undefined
  if (turn.kind !== 'witch') {
    const { targetIds, extraBite } = action
    // the extra bite comes on top of a full set of targets
    if (extraBite !== undefined && (targetIds.length < turn.targetCount || !canExtraBite(state, turn) ||
      targetIds.includes(extraBite) || getInvalidReason(state, turn, extraBite))) {
      return false
    }
    return targetIds.length >= (turn.minTargetCount ?? turn.targetCount) && targetIds.length <= turn.targetCount &&
      new Set(targetIds).size === targetIds.length &&
      targetIds.every((id) => !getInvalidReason(state, turn, id))
  }
  const count = Number(action.save !== undefined) + Number(action.poison !== undefined)
  if (count === 0 || (count === 2 && !state.setup.options.witch_two_potions)) return false
  const witches = listPotionHolders(state, turn)
  const hasPotion = (potion: string) => witches.some((witch) => canUsePotion(witch, potion))
  return witches.length > 0 &&
    (action.save === undefined || (hasPotion(POTION_SAVE) && !getInvalidReason(state, turn, action.save, 'save'))) &&
    (action.poison === undefined || (hasPotion(POTION_POISON) && !getInvalidReason(state, turn, action.poison, 'poison')))
}

// the draw depends only on the seed and the night, so undoing it brings the same name back
export function drawTargets(state: GameState, turn: NightTurn): string[] {
  if (turn.id === 'aura_seer') return drawAura(state, turn)
  const candidates = listPlayers(state).filter((player) =>
    isInPlay(player) && (turn.id === 'red_hood' ? isWolf(player) : player.roleId !== turn.id))
  const drawn = pickRandom(candidates, state.setup.seed, state.round, turn.id)
  return drawn ? [drawn.id] : []
}

// nobody comes up twice until everyone who is not a plain villager has come up once
function drawAura(state: GameState, turn: NightTurn): string[] {
  const [seer] = getActors(state, turn)
  if (!seer) return []
  const candidates = listPlayers(state).filter((player) =>
    isInPlay(player) && player.id !== seer.id && player.roleId !== null && player.roleId !== 'villager')
  const unseen = candidates.filter(({ id }) => !seer.seenAuras?.includes(id))
  const drawn = pickRandom(unseen.length > 0 ? unseen : candidates, state.setup.seed, state.round, turn.id)
  return drawn ? [drawn.id] : []
}

export function getSeerResult(state: GameState, targetId: string): SeerResult {
  const { roleId } = getPlayer(state, targetId)
  if (roleId === null) return 'village'
  if (roleId === 'halfbreed') return 'wolf'
  const faction = getFaction(roleId)
  return faction === 'neutral' && !state.setup.options.seer_sees_neutral ? 'village' : faction
}

// a neutral role is a side of its own, and the cult is one side with its leader
function getRoleSide(player: PlayerState): string {
  const { roleId } = player
  if (roleId === 'cult_leader') return 'cult'
  if (winsWithWolves(player)) return 'wolf'
  return roleId !== null && getFaction(roleId) === 'neutral' ? roleId : 'village'
}

function isSameSide(state: GameState, firstId: string, secondId: string): boolean {
  const mode = state.setup.options.clairvoyant_sides
  if (mode === undefined) return getSeerResult(state, firstId) === getSeerResult(state, secondId)
  const pair = [getPlayer(state, firstId), getPlayer(state, secondId)] as const
  const inCult = (player: PlayerState) => player.inCult === true || player.roleId === 'cult_leader'
  const sideOf = (player: PlayerState) => (mode === 'current' && inCult(player) ? 'cult' : getRoleSide(player))
  return sideOf(pair[0]) === sideOf(pair[1]) || (mode === 'all' && pair.every(inCult))
}

export function getAskedNeighbors(state: GameState, playerId: string): string[] {
  return getNeighbors(state.seatOrder, playerId, (id) => isInPlay(getPlayer(state, id)))
}

// the chosen player in the middle, then the nearest living player on each side
export function getTrailGroup(state: GameState, middleId: string): string[] {
  return [middleId, ...getAskedNeighbors(state, middleId)]
}

export function getTurnResult(state: GameState, turnId: TurnId, targetIds: readonly string[]): TurnResult | undefined {
  const [first, second] = targetIds
  if (first === undefined) return undefined
  switch (turnId) {
    case 'seer':
    case 'wolf_seer':
      return { kind: 'side', side: getSeerResult(state, first) }
    case 'mystic_seer':
      return { kind: 'role', roleId: getPlayer(state, first).roleId ?? 'villager' }
    case 'clairvoyant':
      return { kind: 'same_side', same: second !== undefined && isSameSide(state, first, second) }
    case 'detective':
    case 'trail_reader':
      return { kind: 'has_wolf', found: getTrailGroup(state, first).some((id) => isWolf(getPlayer(state, id))) }
    case 'red_hood':
      return { kind: 'wolf_name' }
    case 'aura_seer':
      return { kind: 'aura' }
    default:
      return undefined
  }
}

// the host may turn a result towards one player, so nothing private may share the screen with it
export function isResultShown(state: GameState): boolean {
  const turn = getCurrentTurn(state)
  const action = turn && state.night?.actions[turn.id]
  return state.night?.stage === 'done' && action !== undefined && getTurnResult(state, action.turn, action.targetIds) !== undefined
}

export function getWolfTargets(state: GameState): readonly string[] {
  const { wolf_pack: pack, silver_wolf: hunt } = state.night?.actions ?? {}
  return [...new Set([...(pack?.targetIds ?? []), pack?.extraBite, ...(hunt?.targetIds ?? [])])].filter((id) => id !== undefined)
}
