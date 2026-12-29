import type { RoleId } from './roles/roleIds.ts'

export const DEFAULT_RULE_OPTIONS = {
  witch_sees_victim: false,
  wasted_save_uses_potion: true,
  witch_two_potions: false,
  guard_self: true,
  seer_sees_neutral: false,
  reveal_role_on_death: false,
  announce_saboteur: false, // Retained for replaying older games.
}

export type RuleOptionId = keyof typeof DEFAULT_RULE_OPTIONS
export type RoleRuleOptionId = Exclude<RuleOptionId, 'reveal_role_on_death' | 'announce_saboteur'>
export type RuleOptions = Record<RuleOptionId, boolean>

export const RULE_OPTION_IDS = Object.keys(DEFAULT_RULE_OPTIONS) as RuleOptionId[]

export const GENERAL_OPTION_IDS = ['reveal_role_on_death'] as const satisfies readonly RuleOptionId[]

// an option listed under several roles is one shared setting
const ROLE_OPTION_IDS: Partial<Record<RoleId, readonly RoleRuleOptionId[]>> = {
  seer: ['seer_sees_neutral'],
  wolf_seer: ['seer_sees_neutral'],
  clairvoyant: ['seer_sees_neutral'],
  guard: ['guard_self'],
  witch: ['witch_sees_victim', 'wasted_save_uses_potion', 'witch_two_potions'],
}

export function getRoleOptions(roleId: RoleId): readonly RoleRuleOptionId[] {
  return ROLE_OPTION_IDS[roleId] ?? []
}
