import type { Platform } from './types.ts'

const nothing = () => undefined

export const platform: Platform = {
  isApp: false,
  vibrate: (durationMs) => void navigator.vibrate?.(durationMs),
  setScreenAwake: nothing,
  setPrivate: nothing,
  listenForPause: () => nothing,
  listenForBack: nothing,
  readBackups: () => Promise.resolve([]),
  writeBackup: () => Promise.resolve(),
  deleteBackup: () => Promise.resolve(),
}
