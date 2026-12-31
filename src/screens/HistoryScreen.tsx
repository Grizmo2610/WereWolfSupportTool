import { AnimatePresence } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '../components/Button.tsx'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { GameResult } from '../components/GameResult.tsx'
import { Page } from '../components/Page.tsx'
import { VillageScene } from '../components/VillageScene.tsx'
import { format } from '../content/format.ts'
import { uiText } from '../content/ui.ts'
import { getGameState } from '../core/game.ts'
import type { Game, GameState } from '../core/types.ts'
import { useBackButton } from '../platform/backButton.ts'
import { deleteGame, listGames } from '../storage/gameStorage.ts'
import { useGameStore, waitForGameSaves } from '../store/gameStore.ts'
import { SettingsButton } from './menu/SettingsButton.tsx'

const GAME_DATE = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })

export function HistoryScreen() {
  const { end, history, home, host } = uiText
  const open = useGameStore((store) => store.open)
  const activeId = useGameStore((store) => store.game?.status === 'active' ? store.game.id : undefined)
  const [games, setGames] = useState<Game[] | null>(null)
  const [selected, setSelected] = useState<{ game: Game; state: GameState } | null>(null)
  const [problem, setProblem] = useState<'read_failed' | 'detail_failed' | 'delete_failed' | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const detail = selected?.game.id !== activeId ? selected : null
  const detailId = detail?.game.id
  const lastOpenedId = useRef<string | undefined>(undefined)
  const heading = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let current = true
    void waitForGameSaves()
      .then(listGames)
      .then((saved) => {
        if (current) setGames(saved.filter(({ status }) => status === 'finished' || status === 'cancelled'))
      })
      .catch(() => {
        if (current) setProblem('read_failed')
      })
    return () => { current = false }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    if (detailId !== undefined) lastOpenedId.current = detailId
    else if (lastOpenedId.current === undefined) return
    const row = detailId === undefined ? document.getElementById(`game-${lastOpenedId.current}`) : null
    if (row) row.focus()
    else heading.current?.focus({ preventScroll: true })
  }, [detailId])

  function openGame(game: Game) {
    if (game.id === activeId || game.status === 'active') return
    setProblem(null)
    try {
      const state = getGameState(game)
      if (state.status !== game.status) {
        setProblem('detail_failed')
        return
      }
      setSelected({ game, state })
    } catch {
      setProblem('detail_failed')
    }
  }

  function closeGame() {
    setSelected(null)
    setProblem(null)
  }

  useBackButton(() => {
    if (!detail) open('home')
    else if (!deleting) closeGame()
  })

  async function removeGame() {
    if (detailId === undefined || deleting) return
    setConfirming(false)
    setDeleting(true)
    setProblem(null)
    try {
      await deleteGame(detailId)
      setGames((saved) => saved?.filter(({ id }) => id !== detailId) ?? null)
      closeGame()
    } catch {
      setProblem('delete_failed')
    } finally {
      setDeleting(false)
    }
  }

  if (detail) {
    return (
      <Page backdrop={<VillageScene />}>
        <div className="mx-auto mb-4 flex max-w-3xl flex-wrap gap-2">
          <Button tone="secondary" className="mr-auto" disabled={deleting} onClick={closeGame}>{history.back}</Button>
          <SettingsButton className="order-last" />
          <Button tone="danger" disabled={deleting} onClick={() => setConfirming(true)}>{history.delete}</Button>
        </div>
        {deleting && <p role="status" className="mx-auto mb-4 max-w-3xl text-text-2">{history.deleting}</p>}
        {problem && <p role="alert" className="mx-auto mb-4 max-w-3xl text-danger">{history[problem]}</p>}
        <div ref={heading} tabIndex={-1} className="outline-none"><GameResult game={detail.game} state={detail.state} /></div>
        <AnimatePresence>
          {confirming && (
            <ConfirmDialog
              title={history.delete_title}
              message={history.delete_message}
              confirmLabel={history.delete}
              danger
              onCancel={() => setConfirming(false)}
              onConfirm={() => void removeGame()}
            />
          )}
        </AnimatePresence>
      </Page>
    )
  }

  const visibleGames = games?.filter(({ id }) => id !== activeId)

  return (
    <Page backdrop={<VillageScene />}>
      <section className="mx-auto max-w-3xl">
        <div className="flex justify-between gap-2">
          <Button tone="secondary" onClick={() => open('home')}>{host.home}</Button>
          <SettingsButton />
        </div>
        <div ref={heading} tabIndex={-1} className="mt-6 mb-4 outline-none"><h1 className="font-display text-3xl font-extrabold">{home.history}</h1></div>
        {problem && <p role="alert" className="mb-4 text-danger">{history[problem]}</p>}
        {games === null && !problem && <p role="status" className="text-text-2">{history.loading}</p>}
        {visibleGames?.length === 0 && <p role="status" className="text-text-2">{history.empty}</p>}
        {visibleGames && visibleGames.length > 0 && (
          <ul className="space-y-2">
            {visibleGames.map((game) => {
              const result = game.status === 'cancelled' ? end.cancelled : game.winner ? end[game.winner] : history.finished
              return (
                <li key={game.id}>
                  <Button id={`game-${game.id}`} tone="secondary" className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 text-start touch-manipulation" onClick={() => openGame(game)}>
                    <span>{result}</span>
                    <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-normal text-text-2">
                      <time dateTime={game.createdAt}>{GAME_DATE.format(new Date(game.createdAt))}</time>
                      <span>{format(history.players, { count: game.players.length })}</span>
                    </span>
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </Page>
  )
}
