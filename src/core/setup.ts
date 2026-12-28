import { getFaction, HIDDEN_ROLE_IDS, ROLE_IDS, type RoleId } from './roles/roleIds.ts'
import type { GameMode, RoleCounts } from './types.ts'

export const MIN_PLAYERS = 4
export const MAX_PLAYERS = 24

// roles join this list once their rules are in the engine
const READY_ROLE_IDS: ReadonlySet<RoleId> = new Set<RoleId>(['villager', 'werewolf', 'seer', 'guard', 'witch'])
const REPEATABLE_ROLE_IDS: ReadonlySet<RoleId> = new Set<RoleId>(['villager', 'werewolf'])

export const SELECTABLE_ROLE_IDS = ROLE_IDS.filter((id) => READY_ROLE_IDS.has(id) && !HIDDEN_ROLE_IDS.has(id))

export type SetupProblem =
  | 'too_few_players'
  | 'too_many_players'
  | 'empty_name'
  | 'duplicate_name'
  | 'no_wolf'
  | 'too_many_roles'
  | 'too_few_roles'
  | 'twin_pair'
  | 'grandmother_needs_red_hood'
  | 'red_hood_needs_grandmother'

export function getMaxCount(roleId: RoleId): number {
  if (REPEATABLE_ROLE_IDS.has(roleId)) return MAX_PLAYERS
  return roleId === 'twin' ? 2 : 1
}

export function findNameProblems(names: readonly string[]): SetupProblem[] {
  const keys = names.map(toNameKey)
  const problems: SetupProblem[] = []
  if (names.length < MIN_PLAYERS) problems.push('too_few_players')
  if (names.length > MAX_PLAYERS) problems.push('too_many_players')
  if (keys.includes('')) problems.push('empty_name')
  if (listDuplicateNames(names).length > 0) problems.push('duplicate_name')
  return problems
}

export function listDuplicateNames(names: readonly string[]): string[] {
  const keys = names.map(toNameKey)
  return names.filter((_, index) => keys[index] !== '' && keys.indexOf(keys[index] ?? '') !== index)
}

function toNameKey(name: string): string {
  return name.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi')
}

export function findRoleProblems(mode: GameMode, roleCounts: RoleCounts, playerCount: number): SetupProblem[] {
  const count = (roleId: RoleId) => roleCounts[roleId] ?? 0
  const total = countRoles(roleCounts)
  const problems: SetupProblem[] = []
  if (!ROLE_IDS.some((id) => getFaction(id) === 'wolf' && count(id) > 0)) problems.push('no_wolf')
  if (total > playerCount) problems.push('too_many_roles')
  if (total < playerCount && mode === 'no-card') problems.push('too_few_roles')
  if (count('twin') === 1) problems.push('twin_pair')
  if (count('grandmother') > count('red_hood')) problems.push('grandmother_needs_red_hood')
  if (count('red_hood') > count('grandmother')) problems.push('red_hood_needs_grandmother')
  return problems
}

export function countRoles(roleCounts: RoleCounts): number {
  return Object.values(roleCounts).reduce((sum, count) => sum + count, 0)
}

export function fillWithVillagers(roleCounts: RoleCounts, playerCount: number): RoleCounts {
  const missing = Math.max(playerCount - countRoles(roleCounts), 0)
  return { ...roleCounts, villager: (roleCounts.villager ?? 0) + missing }
}
