import { changeRole, getPlayer, isWolf, listHolders, listPlayers, updatePlayer } from './players.ts'
import { pickRandom, randomFraction } from './random.ts'
import type { RoleId } from './roles/roleIds.ts'
import { countInDeck } from './turns.ts'
import type { GameState } from './types.ts'

const SOBER_CHANCE = 0.3
const SOBER_ROLE_IDS: readonly RoleId[] = [
  'villager', 'seer', 'mystic_seer', 'clairvoyant', 'detective', 'guard', 'priest', 'witch', 'hunter', 'huntress',
  'sorcerer', 'old_hag', 'prince', 'tough_youth', 'plague_bearer', 'terrorist', 'halfbreed', 'cursed',
]

// the holder is told about the new role unless they are already dead
export function giveRole(state: GameState, id: string, roleId: RoleId): GameState {
  const next = changeRole(state, id, roleId)
  const others = next.notices.filter((notice) => notice.playerId !== id)
  return { ...next, notices: getPlayer(next, id).life === 'dead' ? others : [...others, { playerId: id, roleId }] }
}

export function passOnRoles(state: GameState, deadIds: readonly string[]): GameState {
  let next = state
  for (const deadId of deadIds) {
    const { roleId } = getPlayer(state, deadId)
    if (roleId === null) continue
    for (const { id, cloneTarget } of listLiving(next, 'clone')) {
      if (cloneTarget === deadId) next = giveRole(next, id, roleId)
    }
    if (roleId !== 'seer') continue
    for (const { id } of listLiving(next, 'apprentice_seer')) next = giveRole(next, id, 'seer')
    for (const { id } of listLiving(next, 'medium')) next = giveRole(next, id, 'wolf_seer')
  }
  return next
}

function listLiving(state: GameState, roleId: RoleId) {
  return listHolders(state, [roleId]).filter((player) => player.life === 'alive')
}

export function swapRoles(state: GameState, pair: readonly string[]): GameState {
  const [first, second] = pair.map((id) => getPlayer(state, id))
  if (!first?.roleId || !second?.roleId || (first.life === 'dead' && second.life === 'dead')) return state
  return giveRole(giveRole(state, first.id, second.roleId), second.id, first.roleId)
}

const NON_BITING_WOLF_IDS: ReadonlySet<RoleId> = new Set<RoleId>(['vegetarian_wolf', 'medium'])

export function wakeFangWolves(state: GameState): GameState {
  const living = listPlayers(state).filter((player) => player.life === 'alive')
  const canBite = (player: GameState['players'][string]) =>
    isWolf(player) && player.roleId !== null && !NON_BITING_WOLF_IDS.has(player.roleId)
  return listLiving(state, 'fang_wolf')
    .filter(({ id }) => !living.some((other) => other.id !== id && canBite(other)))
    .reduce((current, { id }) => updatePlayer(current, id, { fangAwake: true }), state)
}

export function soberUp(state: GameState): GameState {
  const { seed } = state.setup
  return listLiving(state, 'drunkard')
    .filter(({ id }) => randomFraction(seed, state.round, `sober:${id}`) < SOBER_CHANCE)
    .reduce((current, { id }) => {
      const free = SOBER_ROLE_IDS.filter((roleId) => roleId === 'villager' || !isTaken(current, roleId))
      return giveRole(current, id, pickRandom(free, seed, state.round, `sober_role:${id}`) ?? 'villager')
    }, state)
}

function isTaken(state: GameState, roleId: RoleId): boolean {
  return countInDeck(state, roleId) > 0 || listHolders(state, [roleId]).length > 0
}
