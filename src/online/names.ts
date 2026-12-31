import namesFile from '../../content/names.yaml'
import { toNameKey } from '../core/setup.ts'

const names = (namesFile as { names: string }).names.trim().split('\n')

// null when every name is taken; `random` is a number from 0 up to 1
export function pickRandomName(takenNames: readonly string[], random = Math.random()): string | null {
  const takenKeys = new Set(takenNames.map(toNameKey))
  const freeNames = names.filter((name) => !takenKeys.has(toNameKey(name)))
  return freeNames[Math.floor(random * freeNames.length)] ?? null
}
