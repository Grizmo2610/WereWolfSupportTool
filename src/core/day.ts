import { getPlayer, listHolders, listPlayers } from './players.ts'
import type { RoleId } from './roles/roleIds.ts'
import { countInDeck } from './turns.ts'
import type { GameState, PlayerState } from './types.ts'

// follows the deck as well as the holders, so a dead card does not change what the host sees
export function isInGame(state: GameState, roleId: RoleId): boolean {
  return countInDeck(state, roleId) > 0 || listHolders(state, [roleId]).length > 0
}

function findLiving(state: GameState, roleId: RoleId, playerId?: string): PlayerState | undefined {
  return listHolders(state, [roleId])
    .find((player) => player.life === 'alive' && (playerId === undefined || player.id === playerId))
}

function isDayOpen(state: GameState): boolean {
  return state.phase === 'day' && state.status === 'active' && !state.winner
}

// the player a vote is about to kill; a tie falls on the living scapegoat
export function getLynchVictimId(state: GameState, targetId: string | undefined, tie?: boolean): string | undefined {
  return tie ? findLiving(state, 'scapegoat')?.id : targetId
}

// a prince who has shown the card can no longer be voted for, until the role itself changes hands
export function isVoteImmune(state: GameState, targetId: string | undefined): boolean {
  if (!state.setup.princeVoteImmunity || targetId === undefined) return false
  const { roleId, usedAbilities } = getPlayer(state, targetId)
  return roleId === 'prince' && usedAbilities.includes('prince')
}

export function findReadyMayor(state: GameState, mayorId?: string): PlayerState | undefined {
  const mayor = findLiving(state, 'mayor', mayorId)
  return mayor && !mayor.usedAbilities.includes('mayor') ? mayor : undefined
}

// nothing to save from when the player is already dead or the prince escapes alone
export function canPardon(state: GameState, victimId: string | undefined, mayorId?: string): boolean {
  if (victimId === undefined || findReadyMayor(state, mayorId) === undefined) return false
  const { life, roleId, usedAbilities } = getPlayer(state, victimId)
  return life === 'alive' && !(roleId === 'prince' && !usedAbilities.includes('prince'))
}

export function findSpiritCaller(state: GameState): PlayerState | undefined {
  return findLiving(state, 'spirit_caller')
}

export function isSpiritRevealed(player: PlayerState): boolean {
  return player.usedAbilities.includes('spirit_caller')
}

export function canRevealSpirit(state: GameState): boolean {
  const caller = findSpiritCaller(state)
  return isDayOpen(state) && caller !== undefined && !isSpiritRevealed(caller)
}

// one question a day, before anyone is hanged
export function isSpiritQuestionOpen(state: GameState): boolean {
  const caller = findSpiritCaller(state)
  return isDayOpen(state) && caller !== undefined && isSpiritRevealed(caller) &&
    !state.day?.asked && !state.day?.lastLynch
}

// only those the whole table knows are dead may be asked
export function canAskSpirit(state: GameState, targetId: string | undefined): boolean {
  return isSpiritQuestionOpen(state) && targetId !== undefined && state.players[targetId]?.life === 'dead'
}

export function findGhost(state: GameState): PlayerState | undefined {
  return listPlayers(state).find((player) => player.roleId === 'ghost' && player.life === 'dead')
}

export function canGiveClue(state: GameState): boolean {
  return isDayOpen(state) && findGhost(state) !== undefined && state.day?.clue === undefined
}
