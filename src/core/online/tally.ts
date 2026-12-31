import { ALPHA_CONVERT, getActors, getInvalidReason, isActionComplete, RAVENOUS_BITE } from '../night.ts'
import { listPlayers } from '../players.ts'
import { pickRandom, randomFraction } from '../random.ts'
import type { GameState, NightTurn } from '../types.ts'
import { findSubmission } from './tasks.ts'
import type { Choice, OnlineGame, PlayerId } from './types.ts'

// most votes first; a level vote is settled by the seed, never by who was faster
export function rankVotes(votes: readonly string[], core: GameState, purpose: string): string[] {
  const counts = new Map<string, number>()
  for (const vote of votes) counts.set(vote, (counts.get(vote) ?? 0) + 1)
  const draw = (vote: string) => randomFraction(core.setup.seed, core.round, `online:${purpose}:${vote}`)
  return [...counts.keys()].sort((one, other) =>
    (counts.get(other) ?? 0) - (counts.get(one) ?? 0) || draw(one) - draw(other) || (one < other ? -1 : 1))
}

// the pack's own choice, before core has a say about whether the bite does anything
export function tallyPack(state: OnlineGame, core: GameState, turn: NightTurn): Choice | undefined {
  const choices = getActors(core, turn).flatMap((wolf) => {
    const choice = findSubmission(state, wolf.id, turn.id)?.choice
    return choice ? [{ wolf, choice }] : []
  })
  const isAllowed = (id: PlayerId) => getInvalidReason(core, turn, id) === undefined
  const votes = choices.flatMap(({ choice }) => choice.targetIds).filter(isAllowed)
  const targetIds = rankVotes(votes, core, 'pack').slice(0, turn.targetCount)
  const convert = targetIds.length > 0 &&
    choices.some(({ wolf, choice }) => choice.convert && wolf.roleId === 'alpha_wolf' && !wolf.usedAbilities.includes(ALPHA_CONVERT))
  const extraBite = choices.find(({ wolf, choice }) => choice.extraBite !== undefined && isAllowed(choice.extraBite) &&
    wolf.roleId === 'ravenous_wolf' && !wolf.usedAbilities.includes(RAVENOUS_BITE))?.choice.extraBite
  const isNew = extraBite !== undefined && !targetIds.includes(extraBite)
  // a free place in the pack's own bite costs the ravenous wolf nothing
  if (isNew && targetIds.length < turn.targetCount) targetIds.push(extraBite)
  else if (isNew) return { targetIds, extraBite, ...(convert && { convert }) }
  return targetIds.length > 0 ? { targetIds, ...(convert && { convert }) } : undefined
}

// several holders of one role vote on whole choices: a pair is one vote, and so are both potions together
export function tallyShared(state: OnlineGame, core: GameState, turn: NightTurn): Choice | undefined {
  const choices = getActors(core, turn)
    .flatMap(({ id }) => findSubmission(state, id, turn.id)?.choice ?? [])
    .filter((choice) => isActionComplete(core, turn, choice) || isSecretRepeat(core, turn, choice))
  const [winning] = rankVotes(choices.map(getChoiceKey), core, `shared:${turn.id}`)
  return choices.find((choice) => getChoiceKey(choice) === winning)
}

// chosen again only because the holder was never told that it had already worked on this player
export function isSecretRepeat(core: GameState, turn: NightTurn, { targetIds, burn }: Choice): boolean {
  const reason = targetIds.length === 1 && !burn ? getInvalidReason(core, turn, targetIds[0] ?? '') : undefined
  return reason === 'in_cult' || reason === 'doused'
}

export function getChoiceKey({ targetIds, save, poison, side, burn, direction }: Choice): string {
  if (save !== undefined || poison !== undefined) return JSON.stringify([save ?? null, poison ?? null])
  return side ?? direction ?? (burn ? 'burn' : [...targetIds].sort().join('+'))
}

// a mandatory choice nobody made in time
export function drawChoice(core: GameState, turn: NightTurn, playerId: PlayerId): Choice | undefined {
  const { seed } = core.setup
  const purpose = `online:timeout:${turn.id}:${playerId}`
  if (turn.kind === 'side') return { targetIds: [], side: randomFraction(seed, core.round, purpose) < 0.5 ? 'wolf' : 'village' }
  const free = listPlayers(core).map(({ id }) => id).filter((id) => id !== playerId && !getInvalidReason(core, turn, id))
  const targetIds: PlayerId[] = []
  while (targetIds.length < turn.targetCount) {
    const drawn = pickRandom(free.filter((id) => !targetIds.includes(id)), seed, core.round, `${purpose}:${targetIds.length}`)
    if (drawn === undefined) return undefined
    targetIds.push(drawn)
  }
  return { targetIds }
}
