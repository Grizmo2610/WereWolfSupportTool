import type { RoleId } from '../core/roles/roleIds.ts'

const ART_FILES = import.meta.glob<string>('../../assets/roles/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

export function getRoleArt(roleId: RoleId): string | undefined {
  return ART_FILES[`../../assets/roles/${roleId}.svg`]
}
