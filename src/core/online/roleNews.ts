import { isInPlay, listHolders, listPlayers } from '../players.ts'
import { isVoteImmune } from '../day.ts'
import type { RoleId } from '../roles/roleIds.ts'
import { change, tell, type Run } from './run.ts'
import type { Bond, DeadPlayer, PlayerId } from './types.ts'

// only the last role of a series of changes is told, and never the reason
export function tellNewRoles(run: Run) {
  for (const { id, roleId, life } of listPlayers(run.core)) {
    if (life === 'dead' || roleId === null || run.state.toldRoles[id] === roleId) continue
    rememberRole(run, id, roleId)
    tell(run, id, { kind: 'new_role', roleId })
  }
}

export function rememberRole(run: Run, playerId: PlayerId, roleId: RoleId) {
  const marks = Object.fromEntries(Object.entries(run.state.marks).filter(([id]) => id !== playerId))
  change(run, { toldRoles: { ...run.state.toldRoles, [playerId]: roleId }, marks })
}

// the pairs of the deck know each other from the first night on
export function introducePairs(run: Run) {
  const twins = listHolders(run.core, ['twin']).map(({ id }) => id)
  const family = listHolders(run.core, ['grandmother', 'red_hood']).map(({ id }) => id)
  const pairs: Bond[] = [{ kind: 'twin', ids: twins }, { kind: 'grandmother', ids: family }]
  for (const bond of pairs.filter(({ ids }) => ids.length === 2)) {
    change(run, { bonds: [...run.state.bonds, bond] })
    for (const id of bond.ids) {
      for (const playerId of bond.ids.filter((other) => other !== id)) tell(run, id, { kind: 'bond', bond: bond.kind, playerId })
    }
  }
}

export function showCard(run: Run, playerId: PlayerId, roleId: RoleId) {
  const others = run.state.shownCards.filter((card) => card.playerId !== playerId)
  change(run, { shownCards: [...others, { playerId, roleId, round: run.core.round }] })
}

// what the village hears about a death: the name, and the card only when the game shows it
export function announceDeath(run: Run, playerId: PlayerId, roleId: RoleId | null): DeadPlayer {
  if (!run.core.setup.options.reveal_role_on_death || roleId === null) return { playerId }
  showCard(run, playerId, roleId)
  return { playerId, roleId }
}

export function isVotable({ core }: Pick<Run, 'core'>, playerId: PlayerId): boolean {
  const player = core.players[playerId]
  return player !== undefined && isInPlay(player) && !isVoteImmune(core, playerId)
}
