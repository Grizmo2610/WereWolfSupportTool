import { create } from 'zustand'

const STORAGE_KEY = 'werewolf-settings'

interface Settings {
  scenery: boolean
  sound: boolean
  volume: number
  vibration: boolean
}

const DEFAULTS: Settings = { scenery: true, sound: true, volume: 50, vibration: true }

function normalizeVolume(volume: number) {
  return Number.isFinite(volume) ? Math.round(Math.min(100, Math.max(0, volume))) : DEFAULTS.volume
}

function loadSettings(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<Settings> | null
    return {
      scenery: typeof saved?.scenery === 'boolean' ? saved.scenery : DEFAULTS.scenery,
      sound: typeof saved?.sound === 'boolean' ? saved.sound : DEFAULTS.sound,
      volume: typeof saved?.volume === 'number' ? normalizeVolume(saved.volume) : DEFAULTS.volume,
      vibration: typeof saved?.vibration === 'boolean' ? saved.vibration : DEFAULTS.vibration,
    }
  } catch {
    return DEFAULTS
  }
}

export const useSettingsStore = create<Settings & { update: (changes: Partial<Settings>) => void }>((set) => ({
  ...loadSettings(),
  update: (changes) => set(changes.volume === undefined
    ? changes
    : { ...changes, volume: normalizeVolume(changes.volume) }),
}))

useSettingsStore.subscribe(({ scenery, sound, volume, vibration }) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ scenery, sound, volume, vibration }))
  } catch {
    // The settings remain available for this session.
  }
})
