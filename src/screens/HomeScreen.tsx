import { AnimatePresence } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '../components/Button.tsx'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { Page } from '../components/Page.tsx'
import { ProjectLinks } from '../components/ProjectLinks.tsx'
import { UpdateNotice } from '../components/UpdateNotice.tsx'
import { VillageScene } from '../components/VillageScene.tsx'
import { Wisps } from '../components/Wisps.tsx'
import { uiText } from '../content/ui.ts'
import { loadSavedSeats } from '../online/seatStorage.ts'
import { useGameStore } from '../store/gameStore.ts'
import { SettingsButton } from './menu/SettingsButton.tsx'
import './HomeScreen.css'

const SECONDARY_SCREENS = ['guide', 'album', 'settings'] as const
const ROOM_SERVER: unknown = import.meta.env.VITE_ROOM_SERVER
const ONLINE_AVAILABLE = import.meta.env.DEV || (typeof ROOM_SERVER === 'string' && ROOM_SERVER !== '')
let lastMenuEntry: (typeof SECONDARY_SCREENS)[number] | undefined

export function HomeScreen() {
  const { app, home, menu } = uiText
  const open = useGameStore((store) => store.open)
  const loaded = useGameStore((store) => store.loaded)
  const hasActiveGame = useGameStore((store) => store.game?.status === 'active')
  const [replacing, setReplacing] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const savedRoom = ONLINE_AVAILABLE ? loadSavedSeats()[0] : undefined

  function openOnline() {
    const hash = savedRoom ? `#/phong/${savedRoom.code}` : '#/phong'
    window.history.pushState({ onlineFrom: 'home' }, '', hash)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  useEffect(() => {
    if (lastMenuEntry) {
      nav.current?.querySelector<HTMLButtonElement>(`[data-menu-entry="${lastMenuEntry}"]`)?.focus({ preventScroll: true })
      lastMenuEntry = undefined
    }
  }, [])

  return (
    <Page
      backdrop={
        <>
          <VillageScene tone="home" />
          <Wisps />
        </>
      }
    >
      <SettingsButton className="home-settings" />
      <div className="home-layout">
        <header className="home-heading">
          <h1 className="font-display font-extrabold">{app.title}</h1>
          <p className="mt-2 text-base text-balance">{app.tagline}</p>
        </header>
        <div className="home-actions">
          <nav ref={nav} aria-label={menu.label} className="home-menu flex w-full flex-col gap-2">
            <Button disabled={!loaded} onClick={() => (hasActiveGame ? setReplacing(true) : open('setup'))}>{home.new_game}</Button>
            {ONLINE_AVAILABLE && (
              <Button onClick={openOnline}>{savedRoom ? uiText.online.return_room : uiText.online.title}</Button>
            )}
            <Button tone="secondary" disabled={!hasActiveGame} onClick={() => open('game')}>{home.continue_game}</Button>
            <Button tone="secondary" disabled={!loaded} onClick={() => open('history')}>{home.history}</Button>
            <div className="grid grid-cols-3 gap-1.5">
              {SECONDARY_SCREENS.map((entry) => (
                <Button key={entry} tone="secondary" className="min-w-0 px-1! py-2! text-sm!" disabled={!loaded} data-menu-entry={entry}
                  onClick={() => {
                    lastMenuEntry = entry
                    open(entry)
                  }}
                >
                  {menu[entry]}
                </Button>
              ))}
            </div>
            {/* an update may change the rules, so a game in progress is finished first */}
            <UpdateNotice postponed={!loaded || hasActiveGame} />
            {loaded && !hasActiveGame && <p className="text-center text-sm text-text">{home.no_active_game}</p>}
          </nav>
          <ProjectLinks />
        </div>
      </div>
      <AnimatePresence>
        {replacing && (
          <ConfirmDialog
            title={home.replace_title}
            message={home.replace_message}
            confirmLabel={home.new_game}
            onCancel={() => setReplacing(false)}
            onConfirm={() => open('setup')}
          />
        )}
      </AnimatePresence>
    </Page>
  )
}
