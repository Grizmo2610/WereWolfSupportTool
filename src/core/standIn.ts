import { getPlayer } from './players.ts'
import type { GameState, NightState } from './types.ts'

export interface StandIn {
  actorId: string
  targetId: string
}

// the stand-in only covers the night on which the choice is made
export function getStandIn(state: GameState, actions: NightState['actions'] | undefined = state.night?.actions): StandIn | undefined {
  const [actorId] = actions?.stand_in?.actorIds ?? []
  const [targetId] = actions?.stand_in?.targetIds ?? []
  if (actorId === undefined || targetId === undefined) return undefined
  const alive = (id: string) => getPlayer(state, id).life === 'alive'
  return alive(actorId) && alive(targetId) ? { actorId, targetId } : undefined
}

// who takes something aimed at this player, where the stand-in itself is out of reach
export function redirectAim(standIn: StandIn | undefined, id: string): string | undefined {
  if (id === standIn?.actorId) return undefined
  return id === standIn?.targetId ? standIn.actorId : id
}
