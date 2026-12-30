import { AnimatePresence } from 'motion/react'
import { useState } from 'react'

import villageLandscape from '../../assets/backgrounds/mountain-village.svg'
import villagePortrait from '../../assets/backgrounds/mountain-village-portrait.svg'
import { Button } from '../components/Button.tsx'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { MotionSwitch } from '../components/MotionSwitch.tsx'
import { Page } from '../components/Page.tsx'
import { ProjectLinks } from '../components/ProjectLinks.tsx'
import { UpdateNotice } from '../components/UpdateNotice.tsx'
import { Wisps } from '../components/Wisps.tsx'
import { uiText } from '../content/ui.ts'
import { useGameStore } from '../store/gameStore.ts'
import './HomeScreen.css'

export function HomeScreen() {
  const { app, home } = uiText
  const open = useGameStore((store) => store.open)
  const loaded = useGameStore((store) => store.loaded)
  const hasActiveGame = useGameStore((store) => store.game?.status === 'active')
  const [replacing, setReplacing] = useState(false)

  return (
    <Page
      backdrop={
        <>
          <picture className="home-scene" aria-hidden="true">
            <source media="(orientation: portrait)" srcSet={villagePortrait} width={590} height={1280} />
            <img src={villageLandscape} alt="" width={1152} height={768} fetchPriority="high" />
          </picture>
          <Wisps />
        </>
      }
    >
      <div className="home-layout">
        <header className="home-heading">
          <h1 className="font-display font-extrabold">{app.title}</h1>
          <p className="mt-2 text-base text-balance">{app.tagline}</p>
        </header>
        <div className="home-actions">
          <nav className="home-menu flex w-full flex-col gap-2">
            <Button disabled={!loaded} onClick={() => (hasActiveGame ? setReplacing(true) : open('setup'))}>{home.new_game}</Button>
            <Button className="home-menu-secondary" tone="secondary" disabled={!hasActiveGame} onClick={() => open('game')}>{home.continue_game}</Button>
            <Button className="home-menu-secondary" tone="secondary" disabled={!loaded} onClick={() => open('history')}>{home.history}</Button>
            {/* an update may change the rules, so a game in progress is finished first */}
            <UpdateNotice postponed={!loaded || hasActiveGame} />
            <MotionSwitch />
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
