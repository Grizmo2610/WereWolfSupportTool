import { useSettingsStore } from '../store/settingsStore.ts'
import type { Platform } from './types.ts'

const nothing = () => undefined

export const platform: Platform = {
  isApp: false,
  vibrate: (durationMs) => {
    if (useSettingsStore.getState().vibration) navigator.vibrate?.(durationMs)
  },
  setScreenAwake: nothing,
  setPrivate: nothing,
  listenForPause: () => nothing,
  listenForBack: nothing,
  readBackups: () => Promise.resolve([]),
  writeBackup: () => Promise.resolve(),
  deleteBackup: () => Promise.resolve(),
}
