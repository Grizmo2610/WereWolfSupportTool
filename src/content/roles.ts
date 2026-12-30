import roles from '../../content/roles.yaml'
import {
  getRoleChoices, getRoleOptions, usesWolfCubLynch, type RoleRuleOptionId, type RuleOptionId, type RuleOptions,
} from '../core/options.ts'
import type { RoleId } from '../core/roles/roleIds.ts'
import { format } from './format.ts'
import { uiText } from './ui.ts'

export type CardId = RoleId | 'couple'

export interface RoleText {
  name: string
  short: string
  skill: string
  win: string
  when?: string
  limit?: string
  wake?: string
  sleep?: string
  wake_first?: string
  sleep_first?: string
  options?: Partial<Record<RuleOptionId, { on: string; off: string }>>
}

// shape is checked by build/validateContent.ts when the file is loaded
const ROLE_TEXTS = roles as Record<CardId, RoleText>

export function getRoleText(cardId: CardId): RoleText {
  return ROLE_TEXTS[cardId]
}

export function getRoleNotes(cardId: CardId, options: RuleOptions): string[] {
  if (cardId === 'couple') return []
  const notes = getRoleText(cardId).options
  // older games judged the clairvoyant by what the seer sees
  const legacy: readonly RoleRuleOptionId[] =
    cardId === 'clairvoyant' && options.clairvoyant_sides === undefined ? ['seer_sees_neutral'] : []
  const switches = [...getRoleOptions(cardId), ...legacy].flatMap((id) => {
    const enabled = id === 'wolf_cub_lynch' ? usesWolfCubLynch(options) : options[id]
    return notes?.[id]?.[enabled ? 'on' : 'off'] ?? []
  })
  const picked = getRoleChoices(cardId).flatMap((id) => {
    if (id === 'scapegoat_min_voters') {
      const count = options[id]
      return count === undefined ? [] : format(uiText[id].note, { count })
    }
    const value = options[id]
    return value === undefined ? [] : uiText[id][`${value}_note`]
  })
  return [...switches, ...picked]
}
