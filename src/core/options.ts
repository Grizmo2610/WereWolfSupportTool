import type { RoleId } from './roles/roleIds.ts'

export const DEFAULT_RULE_OPTIONS = {
  witch_sees_victim: false,
  wasted_save_uses_potion: true,
  witch_two_potions: false,
  guard_self: true,
  seer_sees_neutral: false,
  reveal_role_on_death: false,
  wolf_cub_lynch: false,
  announce_saboteur: false, // Retained for replaying older games.
  killer_wolf_immune: false,
}

// settings where the host picks one value out of several
export const CHOICE_OPTION_VALUES = {
  clairvoyant_sides: ['all', 'current', 'original'],
} as const

export type ChoiceOptionId = keyof typeof CHOICE_OPTION_VALUES
export type ChoiceOptions = { [Id in ChoiceOptionId]: (typeof CHOICE_OPTION_VALUES)[Id][number] }

export const DEFAULT_CHOICE_OPTIONS: ChoiceOptions = { clairvoyant_sides: 'all' }

export type RuleOptionId = keyof typeof DEFAULT_RULE_OPTIONS
export type RoleRuleOptionId = Exclude<RuleOptionId, 'reveal_role_on_death' | 'announce_saboteur'>
// choices are missing in older games, which keep the rule they were created with
export type RuleOptions = Record<Exclude<RuleOptionId, 'wolf_cub_lynch'>, boolean> & { wolf_cub_lynch?: boolean } & Partial<ChoiceOptions>

export const RULE_OPTION_IDS = Object.keys(DEFAULT_RULE_OPTIONS) as RuleOptionId[]

// an option listed under several roles is one shared setting
const ROLE_OPTION_IDS: Partial<Record<RoleId, readonly RoleRuleOptionId[]>> = {
  seer: ['seer_sees_neutral'],
  wolf_seer: ['seer_sees_neutral'],
  guard: ['guard_self'],
  witch: ['witch_sees_victim', 'wasted_save_uses_potion', 'witch_two_potions'],
  wolf_cub: ['wolf_cub_lynch'],
  solo_killer: ['killer_wolf_immune'],
}

const ROLE_CHOICE_IDS: Partial<Record<RoleId, readonly ChoiceOptionId[]>> = {
  clairvoyant: ['clairvoyant_sides'],
}

export function getRoleOptions(roleId: RoleId): readonly RoleRuleOptionId[] {
  return ROLE_OPTION_IDS[roleId] ?? []
}

export function getRoleChoices(roleId: RoleId): readonly ChoiceOptionId[] {
  return ROLE_CHOICE_IDS[roleId] ?? []
}

export function usesWolfCubLynch(options: RuleOptions): boolean {
  return options.wolf_cub_lynch === undefined || (options.reveal_role_on_death && options.wolf_cub_lynch)
}
