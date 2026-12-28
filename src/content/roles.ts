import roles from '../../content/roles.yaml'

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
  options?: Record<string, { on: string; off: string }>
}

// shape is checked by build/validateContent.ts when the file is loaded
const roleTexts = roles as Record<RoleId, RoleText>

export function getRoleText(roleId: RoleId): RoleText {
  return roleTexts[roleId]
}
