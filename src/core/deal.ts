import { shuffle } from './random.ts'
import { ROLE_IDS, type RoleId } from './roles/roleIds.ts'
import type { GameSetup, RoleCounts } from './types.ts'

// cards are dealt from the seed, so every replay of the same game deals the same hand
export function dealRoles(setup: GameSetup): Map<string, RoleId> {
  const cards = shuffle(listCards(setup.roleCounts), setup.seed, 'deal')
  return new Map(setup.players.flatMap((player, index) => {
    const roleId = cards[index]
    return roleId ? [[player.id, roleId] as const] : []
  }))
}

function listCards(roleCounts: RoleCounts): RoleId[] {
  return ROLE_IDS.flatMap((roleId) => Array.from({ length: roleCounts[roleId] ?? 0 }, () => roleId))
}
