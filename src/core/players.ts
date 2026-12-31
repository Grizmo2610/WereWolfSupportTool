import { getFaction, type RoleId } from './roles/roleIds.ts'
import type { EventInput, GameSetup, GameState, PlayerState } from './types.ts'

export function getPlayer(state: GameState, id: string): PlayerState {
  const player = state.players[id]
  if (!player) throw new Error(`Unknown player ${id}`)
  return player
}

export function listPlayers(state: GameState): PlayerState[] {
  return state.seatOrder.map((id) => getPlayer(state, id))
}

export function isInPlay(player: PlayerState): boolean {
  return player.life !== 'dead'
}

export function isWolf(player: PlayerState): boolean {
  return player.roleId !== null && getFaction(player.roleId) === 'wolf'
}

// the traitor shares the wolves' victory without counting as one of them
export function winsWithWolves(player: PlayerState): boolean {
  return isWolf(player) || player.roleId === 'traitor'
}

// the fang wolf bites on night 1 and then sleeps until no other wolf can bite
export function isSleepingFang(state: GameState, player: PlayerState): boolean {
  return player.roleId === 'fang_wolf' && state.round > 1 && !player.fangAwake
}

// online the pack cannot be told who these wolves are, so it may choose them and the bite does nothing
export function isUnknownToPack(state: GameState, player: PlayerState): boolean {
  return state.setup.online === true && (player.roleId === 'medium' || isSleepingFang(state, player))
}

// online, several players may hold the same day skill, so the event says who uses it
export function getNamedActor(setup: GameSetup, event: Pick<EventInput, 'actorIds'>): string | undefined {
  return setup.online ? event.actorIds?.[0] ?? '' : undefined
}

export function listHolders(state: GameState, roles: readonly RoleId[]): PlayerState[] {
  return listPlayers(state).filter((player) => player.roleId !== null && roles.includes(player.roleId))
}

// a new role starts fresh, while blessings, the cult and love stay with the person
export function changeRole(state: GameState, id: string, roleId: RoleId): GameState {
  const player = getPlayer(state, id)
  const previousRoles = player.roleId !== null && player.roleId !== roleId
    ? [...(player.previousRoles ?? []), player.roleId]
    : player.previousRoles
  return updatePlayer(state, id, {
    roleId,
    previousRoles,
    usedAbilities: [],
    lastGuarded: undefined,
    markedTarget: undefined,
    cloneTarget: undefined,
    hoodlumTargets: undefined,
    seenAuras: undefined,
    fangAwake: undefined,
    lastStoodFor: undefined,
  })
}

export function updatePlayer(state: GameState, id: string, changes: Partial<PlayerState>): GameState {
  return { ...state, players: { ...state.players, [id]: { ...getPlayer(state, id), ...changes } } }
}

export function clearWound(state: GameState, id: string): GameState {
  return updatePlayer(state, id, { doomedRound: undefined, doomedAs: undefined })
}
