import { HIDDEN_ROLE_IDS, ROLE_IDS, type RoleId } from '../roles/roleIds.ts'

// the rules of every role in play have been run online; a new role joins only after that
export const ONLINE_READY_ROLE_IDS: ReadonlySet<RoleId> = new Set(ROLE_IDS.filter((id) => !HIDDEN_ROLE_IDS.has(id)))
