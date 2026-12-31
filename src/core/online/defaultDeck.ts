import type { RoleCounts } from '../types.ts'

export function defaultOnlineDeck(playerCount: number): RoleCounts {
  if (playerCount < 4) return { werewolf: 1, villager: Math.max(0, playerCount - 1) }
  const wolves = Math.max(1, Math.floor(playerCount / 4))
  const witch = playerCount >= 6 ? 1 : 0
  return { werewolf: wolves, seer: 1, guard: 1, witch, villager: playerCount - wolves - witch - 2 }
}
