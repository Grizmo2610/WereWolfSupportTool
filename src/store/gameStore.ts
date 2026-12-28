import { create } from 'zustand'

import { appendEvent, createGame, getGameState, undoLastStep } from '../core/game.ts'
import type { EventInput, Game, GameSetup, GameState } from '../core/types.ts'
import { listGames, saveGame } from '../storage/gameStorage.ts'

export type Screen = 'home' | 'setup' | 'game'
type StorageProblem = 'save_failed' | 'load_failed'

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
  leave: () => void
}

// writes run one after another, so an older version can never land on top of a newer one
let lastWrite: Promise<void> = Promise.resolve()

export const useGameStore = create<GameStore>()((set, get) => {
  function persist(game: Game) {
    lastWrite = lastWrite
      .then(() => saveGame(game))
      .then(() => set({ problem: null }))
      .catch(() => set({ problem: 'save_failed' }))
  }

  function change(game: Game) {
    set({ game, state: getGameState(game) })
    persist(game)
  }

  return {
    screen: 'home',
    game: null,
    state: null,
    loaded: false,
    problem: null,

    load: async () => {
      try {
        const game = (await listGames()).find((saved) => saved.status === 'active') ?? null
        set({ game, state: game && getGameState(game), loaded: true })
      } catch {
        set({ loaded: true, problem: 'load_failed' })
      }
    },

    open: (screen) => set({ screen }),

    start: (setup) => {
      const { game, state } = get()
      if (game?.status === 'active' && state) persist(appendEvent(game, state, { type: 'cancel_game' }))
      change(createGame(setup, crypto.randomUUID(), new Date().toISOString()))
      set({ screen: 'game' })
    },

    dispatch: (event) => {
      const { game, state } = get()
      if (game && state) change(appendEvent(game, state, event))
    },

    undo: () => {
      const { game } = get()
      if (game) change(undoLastStep(game))
    },

    leave: () => {
      const finished = get().game?.status !== 'active'
      set(finished ? { screen: 'home', game: null, state: null } : { screen: 'home' })
    },
  }
})
