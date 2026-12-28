const FNV_OFFSET = 0x811c9dc5
const FNV_PRIME = 0x01000193

// a result depends only on its inputs, so undo and replay cannot re-roll it
export function randomFraction(seed: string, round: number, purpose: string): number {
  let hash = FNV_OFFSET
  for (const char of `${seed}|${round}|${purpose}`) {
    hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), FNV_PRIME)
  }
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b)
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35)
  return ((hash ^ (hash >>> 16)) >>> 0) / 2 ** 32
}

export function pickRandom<T>(items: readonly T[], seed: string, round: number, purpose: string): T | undefined {
  return items[Math.floor(randomFraction(seed, round, purpose) * items.length)]
}

export function shuffle<T>(items: readonly T[], seed: string, purpose: string): T[] {
  const result = [...items]
  for (let last = result.length - 1; last > 0; last--) {
    const other = Math.floor(randomFraction(seed, 0, `${purpose}:${last}`) * (last + 1))
    const moved = result[last] as T
    result[last] = result[other] as T
    result[other] = moved
  }
  return result
}
