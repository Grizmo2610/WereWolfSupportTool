import { create } from 'zustand'

import { appendEvent, createGame, getGameState, undoLastStep } from '../core/game.ts'
import { lockHandover } from '../core/handover.ts'
import type { EventInput, Game, GameSetup, GameState } from '../core/types.ts'
import { listGames, readRevision, saveGames, StaleGameError } from '../storage/gameStorage.ts'
import { createPasscode } from '../storage/passcode.ts'

export type Screen = 'home' | 'setup' | 'game' | 'history' | 'guide' | 'album' | 'settings' | 'online'
type StorageProblem = 'save_failed' | 'load_failed' | 'changed_elsewhere'

interface GameStore {
  screen: Screen
  game: Game | null
  state: GameState | null
  loaded: boolean
  // the screen is covered while a handover is being saved or the saved version is being checked
  covered: boolean
  problem: StorageProblem | null
  load: () => Promise<void>
  open: (screen: Screen) => void
  start: (setup: GameSetup) => void
  dispatch: (event: EventInput) => void
  undo: () => void
  amend: (changes: Partial<Pick<Game, 'handover' | 'dealt' | 'players'>>) => void
  handOver: (changes: Pick<Game, 'handover' | 'dealt'>) => Promise<void>
  setPass: (playerId: string, pass: string) => Promise<void>
  cover: () => void
  checkSaved: () => Promise<void>
  leave: () => void
}

// writes run one after another, so an older version can never land on top of a newer one
let lastWrite: Promise<void> = Promise.resolve()
// a failed write stays here and is saved together with the next change
const unsaved = new Map<string, Game>()
// the revision each game had when this tab last read or saved it
const storedRevisions = new Map<string, number>()
let handingOver = false
let lastPassRequest = 0
const otherTabs = new BroadcastChannel('werewolf-host')

export function waitForGameSaves(): Promise<void> {
  return lastWrite
}

export const useGameStore = create<GameStore>()((set, get) => {
  const isOutdated = () => get().problem === 'changed_elsewhere'

  async function writeUnsaved() {
    const games = [...unsaved.values()]
    if (isOutdated() || games.length === 0) return
    try {
      await saveGames(games, storedRevisions)
      for (const game of games) {
        storedRevisions.set(game.id, game.revision)
        if (unsaved.get(game.id) === game) unsaved.delete(game.id)
      }
      set({ problem: null })
      otherTabs.postMessage('saved')
    } catch (error) {
      set({ problem: error instanceof StaleGameError ? 'changed_elsewhere' : 'save_failed' })
    }
  }

  function save(games: readonly Game[]) {
    for (const game of games) unsaved.set(game.id, game)
    lastWrite = lastWrite.then(writeUnsaved)
    return lastWrite
  }

  function change(game: Game, alsoSave: readonly Game[] = []) {
    if (isOutdated() || handingOver) return
    set({ game, state: getGameState(game) })
    void save([...alsoSave, game])
  }

  return {
    screen: 'home',
    game: null,
    state: null,
    loaded: false,
    covered: false,
    problem: null,

    load: async () => {
      try {
        const saved = (await listGames()).find(({ status }) => status === 'active') ?? null
        const game = saved?.handover ? { ...saved, handover: lockHandover(saved.handover) } : saved
        if (game) storedRevisions.set(game.id, game.revision)
        set({ game, state: game && getGameState(game), loaded: true })
        // home would let the player holding the phone replace the game and read it in the history
        if (game?.handover) set({ screen: 'game' })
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

    // the next holder sees the phone only once the handover is saved, so a reload cannot go back past it
    handOver: async (changes) => {
      const { game } = get()
      if (!game || isOutdated() || handingOver) return
      const next = { ...game, ...changes, revision: game.revision + 1 }
      handingOver = true
      set({ covered: true })
      const wasFailing = get().problem === 'save_failed'
      await save([next])
      handingOver = false
      // the first failure keeps the phone with the same person; pressing again goes on even if storage is broken
      if (get().problem === 'save_failed' && !wasFailing) {
        unsaved.delete(next.id)
        set({ covered: false })
        return
      }
      set(isOutdated() ? { covered: false } : { game: next, state: getGameState(next), covered: false })
    },

    // an empty pass removes the old one; only the latest request counts
    setPass: async (playerId, pass) => {
      const request = ++lastPassRequest
      const gameId = get().game?.id
      const code = pass === '' ? { passHash: undefined, passSalt: undefined } : await createPasscode(pass)
      if (request !== lastPassRequest || get().game?.id !== gameId) return
      const players = get().game?.players.map((player) => (player.id === playerId ? { ...player, ...code } : player))
      get().amend({ players })
      await lastWrite
    },

    cover: () => {
      if (get().game) set({ covered: true })
    },

    checkSaved: async () => {
      await lastWrite
      const id = get().game?.id
      if (id !== undefined) {
        const wasStored = storedRevisions.has(id)
        const saved = await readRevision(id).catch(() => 0)
        await lastWrite
        const isDeleted = saved === undefined && wasStored
        const isNewer = (saved ?? 0) > (storedRevisions.get(id) ?? 0)
        if (get().game?.id === id && (isDeleted || isNewer)) set({ problem: 'changed_elsewhere' })
      }
      if (!document.hidden && !handingOver) set({ covered: false })
    },

    leave: () => {
      const finished = get().game?.status !== 'active'
      set(finished ? { screen: 'home', game: null, state: null } : { screen: 'home' })
    },
  }
})

otherTabs.addEventListener('message', () => void useGameStore.getState().checkSaved())
document.addEventListener('visibilitychange', () => {
  const { cover, checkSaved } = useGameStore.getState()
  if (document.hidden) cover()
  else void checkSaved()
})
