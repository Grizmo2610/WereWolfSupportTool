import { isInPlay, listHolders } from './players.ts'
import { HIDDEN_ROLE_IDS, type RoleId } from './roles/roleIds.ts'
import type { GameState, NightTurn, TurnId } from './types.ts'

const PACK_ROLE_IDS: RoleId[] = [
  'werewolf', 'alpha_wolf', 'wolf_cub', 'lone_wolf', 'vegetarian_wolf', 'wolf_seer',
  'ravenous_wolf', 'silver_wolf', 'fang_wolf',
]

const ASSIGN_ONLY_ROLE_IDS: readonly RoleId[] = [
  'halfbreed', 'medium', 'prince', 'cursed', 'terrorist', 'plague_bearer', 'tough_youth', 'drunkard', 'apprentice_seer', 'fool', 'gambler', 'rust_guard', 'bounty_hunter', 'relic_keeper',
  'traitor', 'old_man', 'mayor', 'spirit_caller', 'scapegoat',
]

// called before everyone else, since the ghost can no longer be chosen afterwards
const GHOST_TURN: NightTurn = { id: 'ghost', roles: ['ghost'], kind: 'meet', targetCount: 0 }

const FIRST_NIGHT_TURNS: readonly NightTurn[] = [
  target('clone'),
  target('cupid', { targetCount: 2 }),
  { id: 'twin', roles: ['twin'], kind: 'meet', targetCount: 0 },
  { id: 'grandmother', roles: ['grandmother'], kind: 'meet', targetCount: 0 },
  { id: 'red_hood', roles: ['red_hood'], kind: 'meet', targetCount: 0 },
  target('hunter', { required: true }),
  target('hoodlum', { targetCount: 2, required: true }),
]

const EVERY_NIGHT_TURNS: readonly NightTurn[] = [
  target('stand_in'),
  { id: 'trained_wolf', roles: ['trained_wolf'], kind: 'side', targetCount: 0, required: true },
  { id: 'wolf_pack', roles: PACK_ROLE_IDS, kind: 'target', targetCount: 1 },
  target('silver_wolf'),
  target('guard'),
  target('priest', { oncePerGame: true }),
  target('monk', { oncePerGame: true }),
  target('seer'),
  target('mystic_seer'),
  target('wolf_seer'),
  target('clairvoyant', { targetCount: 2 }),
  { id: 'aura_seer', roles: ['aura_seer'], kind: 'draw', targetCount: 1 },
  target('detective', { oncePerGame: true }),
  target('trail_reader'),
  { id: 'tamer', roles: ['tamer'], kind: 'direction', targetCount: 0, oncePerGame: true },
  { id: 'witch', roles: ['witch'], kind: 'witch', targetCount: 1 },
  target('huntress', { oncePerGame: true }),
  target('solo_killer'),
  target('arsonist', { kind: 'arson' }),
  target('vampire'),
  target('cult_leader'),
  { id: 'gambler', roles: ['gambler'], kind: 'draw', targetCount: 1 },
  target('sorcerer'),
  target('old_hag'),
  target('saboteur', { targetCount: 2, oncePerGame: true }),
  { id: 'red_hood', roles: ['red_hood'], kind: 'draw', targetCount: 1 },
]

function target(roleId: RoleId, extra: Partial<NightTurn> = {}): NightTurn {
  return { id: roleId, roles: [roleId], kind: 'target', targetCount: 1, ...extra }
}

export function buildTurns(state: GameState): NightTurn[] {
  // a trained wolf that sides with the pack turns into a plain werewolf in the middle of night 1
  const inGame = (roleId: RoleId) =>
    !HIDDEN_ROLE_IDS.has(roleId) && (countInDeck(state, roleId) > 0 || listHolders(state, [roleId]).length > 0 ||
      (roleId === 'werewolf' && countInDeck(state, 'trained_wolf') > 0))
  return listTurns(state).map((turn) => {
    const roles = turn.roles.filter(inGame)
    if (turn.id === 'wolf_pack' && state.doubleBiteRound === state.round) {
      return { ...turn, roles, targetCount: 2, minTargetCount: 1 }
    }
    return { ...turn, roles }
  }).filter((turn) => turn.roles.length > 0)
}

function listTurns(state: GameState): NightTurn[] {
  // the silver wolf hunts alone on even nights only
  const everyNight = EVERY_NIGHT_TURNS.filter((turn) => turn.id !== 'silver_wolf' || state.round % 2 === 0)
  if (state.round > 1) {
    return everyNight.filter((turn) => turn.id !== 'trained_wolf' && (turn.id !== 'red_hood' || isGrandmotherDead(state)))
  }
  const turns = [...FIRST_NIGHT_TURNS, ...everyNight.filter((turn) => turn.id !== 'gambler' && turn.id !== 'red_hood')]
  if (state.setup.mode === 'no-card') return [GHOST_TURN, ...turns]

  // with cards, a result that depends on every role has to wait until all of them are known
  const late = listLateTurns(state)
  return [
    GHOST_TURN,
    ...ASSIGN_ONLY_ROLE_IDS.map((id): NightTurn => ({ id, roles: [id], kind: 'assign', targetCount: 0 })),
    ...turns.filter((turn) => !late.has(turn.id)),
    ...turns.filter((turn) => late.has(turn.id)),
  ]
}

function listLateTurns(state: GameState): ReadonlySet<TurnId> {
  const late: TurnId[] = ['mystic_seer', 'clairvoyant', 'aura_seer']
  return new Set(state.setup.options.seer_sees_neutral ? ['seer', 'wolf_seer', ...late] : late)
}

function isGrandmotherDead(state: GameState): boolean {
  const holders = listHolders(state, ['grandmother'])
  return holders.length > 0 && !holders.some(isInPlay)
}

export function countInDeck(state: GameState, roleId: RoleId): number {
  return state.setup.roleCounts[roleId] ?? 0
}

// some roles only act on night 1, so a player who gets one later acts once right away
export function getBonusTurn(roleId: RoleId): NightTurn | undefined {
  return FIRST_NIGHT_TURNS.find((turn) => turn.kind === 'target' && turn.id === roleId)
}
