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
