import type { RoleId } from './roles/roleIds.ts'

export const DEFAULT_RULE_OPTIONS = {
  witch_sees_victim: false,
  wasted_save_uses_potion: true,
  witch_two_potions: false,
  guard_self: true,
  seer_sees_neutral: false,
  reveal_role_on_death: false,
  announce_saboteur: false,
}

export type RuleOptionId = keyof typeof DEFAULT_RULE_OPTIONS
export type RuleOptions = Record<RuleOptionId, boolean>

export const RULE_OPTION_IDS = Object.keys(DEFAULT_RULE_OPTIONS) as RuleOptionId[]

export const GENERAL_OPTION_IDS: readonly RuleOptionId[] = ['reveal_role_on_death']

// an option listed under several roles is one shared setting
const ROLE_OPTION_IDS: Partial<Record<RoleId, readonly RuleOptionId[]>> = {
  seer: ['seer_sees_neutral'],
  wolf_seer: ['seer_sees_neutral'],
  clairvoyant: ['seer_sees_neutral'],
  guard: ['guard_self'],
  witch: ['witch_sees_victim', 'wasted_save_uses_potion', 'witch_two_potions'],
  saboteur: ['announce_saboteur'],
}

export function getRoleOptions(roleId: RoleId): readonly RuleOptionId[] {
  return ROLE_OPTION_IDS[roleId] ?? []
}
