import type { Game } from '../core/types.ts'

export interface Platform {
  // true only in the phone app, false on the website
  isApp: boolean
  vibrate: (durationMs: number) => void
  setScreenAwake: (awake: boolean) => void
  // hides the screen from screenshots and from the list of recent apps
  setPrivate: (isPrivate: boolean) => void
  listenForPause: (handler: () => void) => () => void
  // the handler returns false when there is nothing left to go back to
  listenForBack: (handler: () => boolean) => void
  // a second copy of the saved games, outside the browser storage that the system may clear
  readBackups: () => Promise<Game[]>
  writeBackup: (game: Game) => Promise<void>
  deleteBackup: (id: string) => Promise<void>
}
