import roles from '../../content/roles.yaml'
import { getRoleOptions, type RuleOptionId, type RuleOptions } from '../core/options.ts'
import type { RoleId } from '../core/roles/roleIds.ts'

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
const ROLE_TEXTS = roles as Record<RoleId, RoleText>

export function getRoleText(roleId: RoleId): RoleText {
  return ROLE_TEXTS[roleId]
}

export function getRoleNotes(roleId: RoleId, options: RuleOptions): string[] {
  const notes = getRoleText(roleId).options
  return getRoleOptions(roleId).flatMap((id) => notes?.[id]?.[options[id] ? 'on' : 'off'] ?? [])
}
