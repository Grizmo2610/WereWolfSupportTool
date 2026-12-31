import { KeepAwake } from '@capacitor-community/keep-awake'
import { App } from '@capacitor/app'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Haptics } from '@capacitor/haptics'
import { PrivacyScreen } from '@capacitor/privacy-screen'

import { SCHEMA_VERSION, getGameState } from '../core/game.ts'
import type { Game } from '../core/types.ts'
import { useSettingsStore } from '../store/settingsStore.ts'
import type { Platform } from './types.ts'

const directory = Directory.Data
const BACKUP_FOLDER = 'games'
const FILE_NOT_FOUND = 'OS-PLUG-FILE-0008'
const pauseHandlers = new Set<() => void>()

const getBackupPath = (id: string) => `${BACKUP_FOLDER}/${id}.json`
// a phone feature that fails must never stop the game
const ignoreFailure = (call: Promise<unknown>) => void call.catch(() => undefined)

ignoreFailure(App.addListener('pause', () => {
  for (const handler of pauseHandlers) handler()
}))

async function readBackup(name: string): Promise<Game[]> {
  try {
    const { data } = await Filesystem.readFile({ path: `${BACKUP_FOLDER}/${name}`, directory, encoding: Encoding.UTF8 })
    const game = JSON.parse(String(data)) as Game
    if (game.schemaVersion !== SCHEMA_VERSION || `${game.id}.json` !== name) return []
    return getGameState(game).status === game.status ? [game] : []
  } catch {
    return []
  }
}

const isMissing = (error: unknown) =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === FILE_NOT_FOUND

export const platform: Platform = {
  isApp: true,
  vibrate: (duration) => {
    if (useSettingsStore.getState().vibration) ignoreFailure(Haptics.vibrate({ duration }))
  },
  setScreenAwake: (awake) => ignoreFailure(awake ? KeepAwake.keepAwake() : KeepAwake.allowSleep()),
  setPrivate: (isPrivate) => ignoreFailure(isPrivate ? PrivacyScreen.enable() : PrivacyScreen.disable()),
  listenForPause: (handler) => {
    pauseHandlers.add(handler)
    return () => { pauseHandlers.delete(handler) }
  },
  listenForBack: (handler) => {
    ignoreFailure(App.addListener('backButton', () => {
      if (!handler()) ignoreFailure(App.minimizeApp())
    }).then(() => App.toggleBackButtonHandler({ enabled: true })))
  },
  readBackups: async () => {
    const { files } = await Filesystem.readdir({ path: BACKUP_FOLDER, directory }).catch((error: unknown) => {
      if (isMissing(error)) return { files: [] }
      throw error
    })
    return (await Promise.all(files.filter(({ name }) => name.endsWith('.json')).map(({ name }) => readBackup(name)))).flat()
  },
  writeBackup: async (game) => {
    const path = getBackupPath(game.id)
    const temporaryPath = `${path}.tmp`
    await Filesystem.writeFile({
      path: temporaryPath,
      directory,
      encoding: Encoding.UTF8,
      recursive: true,
      data: JSON.stringify(game),
    })
    await Filesystem.rename({ from: temporaryPath, to: path, directory })
  },
  deleteBackup: async (id) => {
    const path = getBackupPath(id)
    for (const file of [`${path}.tmp`, path]) {
      await Filesystem.deleteFile({ path: file, directory }).catch((error: unknown) => {
        if (!isMissing(error)) throw error
      })
    }
  },
}
