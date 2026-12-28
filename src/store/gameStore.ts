import { create } from 'zustand'

import { appendEvent, createGame, getGameState, undoLastStep } from '../core/game.ts'
import { lockHandover } from '../core/handover.ts'
import type { EventInput, Game, GameSetup, GameState } from '../core/types.ts'
import { listGames, saveGames, StaleGameError } from '../storage/gameStorage.ts'
import { createPasscode } from '../storage/passcode.ts'

export type Screen = 'home' | 'setup' | 'game'
type StorageProblem = 'save_failed' | 'load_failed' | 'changed_elsewhere'

interface GameStore {
  screen: Screen
  game: Game | null
  state: GameState | null
  loaded: boolean
  problem: StorageProblem | null
  load: () => Promise<void>
  open: (screen: Screen) => void
  start: (setup: GameSetup) => void
  dispatch: (event: EventInput) => void
  undo: () => void
  amend: (changes: Partial<Pick<Game, 'handover' | 'dealt' | 'players'>>) => void
  setPass: (playerId: string, pass: string) => Promise<void>
  leave: () => void
}

// writes run one after another, so an older version can never land on top of a newer one
let lastWrite: Promise<void> = Promise.resolve()

export const useGameStore = create<GameStore>()((set, get) => {
  const isOutdated = () => get().problem === 'changed_elsewhere'

  async function write(games: readonly Game[]) {
    if (isOutdated()) return
    try {
      await saveGames(games)
      set({ problem: null })
    } catch (error) {
      set({ problem: error instanceof StaleGameError ? 'changed_elsewhere' : 'save_failed' })
    }
  }

  function change(game: Game, alsoSave: readonly Game[] = []) {
    if (isOutdated()) return
    set({ game, state: getGameState(game) })
    lastWrite = lastWrite.then(() => write([...alsoSave, game]))
  }

  return {
    screen: 'home',
    game: null,
    state: null,
    loaded: false,
    problem: null,

    load: async () => {
      try {
        const saved = (await listGames()).find(({ status }) => status === 'active') ?? null
        const game = saved?.handover ? { ...saved, handover: lockHandover(saved.handover) } : saved
        set({ game, state: game && getGameState(game), loaded: true })
      } catch {
        set({ loaded: true, problem: 'load_failed' })
      }
    },

    open: (screen) => set({ screen }),

    start: (setup) => {
      const { game, state } = get()
      const replaced = game?.status === 'active' && state ? [appendEvent(game, state, { type: 'cancel_game' })] : []
      change(createGame(setup, crypto.randomUUID(), new Date().toISOString()), replaced)
      set({ screen: 'game' })
    },

    dispatch: (event) => {
      const { game, state } = get()
      if (!game || !state) return
      const updated = appendEvent(game, state, event)
      if (updated !== game) change(updated)
    },

    undo: () => {
      const { game } = get()
      if (game) change(undoLastStep(game))
    },

    amend: (changes) => {
      const { game } = get()
      if (game) change({ ...game, ...changes, revision: game.revision + 1 })
    },

    // an empty pass removes the old one
    setPass: async (playerId, pass) => {
      const code = pass === '' ? { passHash: undefined, passSalt: undefined } : await createPasscode(pass)
      const players = get().game?.players.map((player) => (player.id === playerId ? { ...player, ...code } : player))
      get().amend({ players })
    },

    leave: () => {
      const finished = get().game?.status !== 'active'
      set(finished ? { screen: 'home', game: null, state: null } : { screen: 'home' })
    },
  }
})
