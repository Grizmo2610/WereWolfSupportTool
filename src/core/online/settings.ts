import type { OnlineSettings } from './types.ts'

export const DEFAULT_ONLINE_SETTINGS: OnlineSettings = {
  revealSeconds: 30,
  firstNightSeconds: 90,
  nightSeconds: 60,
  discussionSeconds: 300,
  voteSeconds: 45,
  endNightEarly: true,
  openVoteAutomatically: true,
  announceSwap: false,
}

type DurationId = { [Id in keyof OnlineSettings]: OnlineSettings[Id] extends number ? Id : never }[keyof OnlineSettings]

export const DURATION_RANGES: Record<DurationId, { min: number; max: number }> = {
  revealSeconds: { min: 15, max: 120 },
  firstNightSeconds: { min: 45, max: 300 },
  nightSeconds: { min: 30, max: 180 },
  discussionSeconds: { min: 60, max: 1200 },
  voteSeconds: { min: 20, max: 180 },
}

const SECOND_MS = 1000

export const GRACE_MS = 2 * SECOND_MS
export const DAWN_MS = 8 * SECOND_MS
// with the grace on top, the wait lasts ten seconds
export const MAYOR_MS = 8 * SECOND_MS
export const VOTE_RESULT_MS = 10 * SECOND_MS
export const RELIC_RESULT_MS = 15 * SECOND_MS
export const SHORTEST_NIGHT_MS = 15 * SECOND_MS
export const VOTE_CLOSING_MS = 3 * SECOND_MS
export const ADDED_TIME_MS = 60 * SECOND_MS
export const AWAY_LIMIT_MS = 10 * SECOND_MS
export const SAVE_RETRY_DELAYS_MS = [1, 2, 4, 8, 16].map((seconds) => seconds * SECOND_MS)
export const MAX_IDLE_ROUNDS = 3

export function toMs(seconds: number): number {
  return seconds * SECOND_MS
}

export function completeSettings(settings: Partial<OnlineSettings> = {}): OnlineSettings {
  const complete = { ...DEFAULT_ONLINE_SETTINGS }
  for (const id of Object.keys(DURATION_RANGES) as DurationId[]) {
    const { min, max } = DURATION_RANGES[id]
    const wanted = settings[id]
    if (typeof wanted === 'number' && Number.isFinite(wanted)) complete[id] = Math.min(Math.max(Math.round(wanted), min), max)
  }
  for (const id of ['endNightEarly', 'openVoteAutomatically', 'announceSwap'] as const) {
    const wanted = settings[id]
    if (typeof wanted === 'boolean') complete[id] = wanted
  }
  return complete
}
