type SeatDirection = 1 | -1

export function getNeighbors(seatOrder: readonly string[], playerId: string, isAlive: (id: string) => boolean): string[] {
  const next = findLivingFrom(seatOrder, playerId, 1, isAlive)
  const previous = findLivingFrom(seatOrder, playerId, -1, isAlive)
  return [...new Set([previous, next])].filter((id) => id !== undefined)
}

function findLivingFrom(
  seatOrder: readonly string[],
  playerId: string,
  direction: SeatDirection,
  isAlive: (id: string) => boolean,
): string | undefined {
  const start = seatOrder.indexOf(playerId)
  if (start === -1) return undefined
  const count = seatOrder.length
  for (let step = 1; step < count; step++) {
    const candidate = seatOrder[(start + direction * step + count * step) % count]
    if (candidate !== undefined && isAlive(candidate)) return candidate
  }
  return undefined
}

export function moveSeat(seatOrder: readonly string[], from: number, to: number): string[] {
  const result = [...seatOrder]
  const [moved] = result.splice(from, 1)
  if (moved !== undefined) result.splice(to, 0, moved)
  return result
}
