import type { RoleId } from '../core/roles/roleIds.ts'

const artFiles = import.meta.glob<string>('../../assets/roles/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

export function getRoleArt(roleId: RoleId): string | undefined {
  return artFiles[`../../assets/roles/${roleId}.svg`]
}
