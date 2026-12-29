import { KeepAwake } from '@capacitor-community/keep-awake'
import { App } from '@capacitor/app'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Haptics } from '@capacitor/haptics'
import { PrivacyScreen } from '@capacitor/privacy-screen'

import type { Game } from '../core/types.ts'
import type { Platform } from './types.ts'

const directory = Directory.Data
const BACKUP_FOLDER = 'games'

const getBackupPath = (id: string) => `${BACKUP_FOLDER}/${id}.json`
// a phone feature that fails must never stop the game
const ignoreFailure = (call: Promise<unknown>) => void call.catch(() => undefined)

async function readBackup(path: string): Promise<Game[]> {
  try {
    const { data } = await Filesystem.readFile({ path, directory, encoding: Encoding.UTF8 })
    return [JSON.parse(String(data)) as Game]
  } catch {
    // a file cut short while it was being written is skipped
    return []
  }
}

async function hasBackup(path: string): Promise<boolean> {
  return Filesystem.stat({ path, directory }).then(() => true, () => false)
}

export const platform: Platform = {
  vibrate: (duration) => ignoreFailure(Haptics.vibrate({ duration })),
  setScreenAwake: (awake) => ignoreFailure(awake ? KeepAwake.keepAwake() : KeepAwake.allowSleep()),
  setPrivate: (isPrivate) => ignoreFailure(isPrivate ? PrivacyScreen.enable() : PrivacyScreen.disable()),
  listenForBack: (handler) => {
    ignoreFailure(App.addListener('backButton', () => {
      if (!handler()) ignoreFailure(App.minimizeApp())
    }))
  },
  readBackups: async () => {
    if (!(await hasBackup(BACKUP_FOLDER))) return []
    const { files } = await Filesystem.readdir({ path: BACKUP_FOLDER, directory })
    return (await Promise.all(files.map(({ name }) => readBackup(`${BACKUP_FOLDER}/${name}`)))).flat()
  },
  writeBackup: async (game) => {
    await Filesystem.writeFile({
      path: getBackupPath(game.id),
      directory,
      encoding: Encoding.UTF8,
      recursive: true,
      data: JSON.stringify(game),
    })
  },
  deleteBackup: async (id) => {
    const path = getBackupPath(id)
    if (await hasBackup(path)) await Filesystem.deleteFile({ path, directory })
  },
}
