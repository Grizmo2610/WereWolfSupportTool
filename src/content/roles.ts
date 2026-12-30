import roles from '../../content/roles.yaml'
import { getRoleOptions, usesWolfCubLynch, type RuleOptionId, type RuleOptions } from '../core/options.ts'
import type { RoleId } from '../core/roles/roleIds.ts'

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
  return getRoleOptions(cardId).flatMap((id) => {
    const enabled = id === 'wolf_cub_lynch' ? usesWolfCubLynch(options) : options[id]
    return notes?.[id]?.[enabled ? 'on' : 'off'] ?? []
  })
}
