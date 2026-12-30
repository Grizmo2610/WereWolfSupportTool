export const VILLAGE_ROLE_IDS = [
  'villager', 'seer', 'apprentice_seer', 'mystic_seer', 'clairvoyant', 'detective', 'guard',
  'priest', 'witch', 'hunter', 'huntress', 'plague_bearer', 'cupid', 'terrorist', 'halfbreed',
  'cursed', 'clone', 'grandmother', 'red_hood', 'twin', 'sorcerer', 'old_hag', 'prince',
  'tough_youth', 'gambler', 'drunkard', 'bounty_hunter', 'stand_in', 'rust_guard', 'relic_keeper', 'trail_reader',
  'mayor', 'aura_seer', 'monk', 'old_man', 'ghost', 'spirit_caller', 'scapegoat', 'tamer',
  // picks a side on night 1, and is not a wolf until then
  'trained_wolf',
  // wins with the wolves without being one
  'traitor',
] as const

export const WOLF_ROLE_IDS = [
  'werewolf', 'alpha_wolf', 'wolf_cub', 'lone_wolf', 'vegetarian_wolf', 'wolf_seer', 'medium',
  'ravenous_wolf', 'silver_wolf', 'fang_wolf',
] as const

export const NEUTRAL_ROLE_IDS = [
  'fool', 'solo_killer', 'cult_leader', 'vampire', 'saboteur', 'hoodlum', 'arsonist',
] as const

export const ROLE_IDS = [...VILLAGE_ROLE_IDS, ...WOLF_ROLE_IDS, ...NEUTRAL_ROLE_IDS] as const

export type RoleId = (typeof ROLE_IDS)[number]
export type Faction = 'village' | 'wolf' | 'neutral'

const WOLF_ROLES: ReadonlySet<string> = new Set(WOLF_ROLE_IDS)
const NEUTRAL_ROLES: ReadonlySet<string> = new Set(NEUTRAL_ROLE_IDS)

export function getFaction(roleId: RoleId): Faction {
  if (WOLF_ROLES.has(roleId)) return 'wolf'
  return NEUTRAL_ROLES.has(roleId) ? 'neutral' : 'village'
}

export const HIDDEN_ROLE_IDS: ReadonlySet<RoleId> = new Set<RoleId>([
  'vampire',
  // declared ahead of their rules; each one leaves this list once it is playable
  'mayor', 'aura_seer', 'monk', 'old_man', 'ghost', 'spirit_caller', 'scapegoat', 'tamer', 'trained_wolf',
  'fang_wolf', 'traitor', 'hoodlum', 'arsonist',
])
