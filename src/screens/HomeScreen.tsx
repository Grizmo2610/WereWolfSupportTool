import { AnimatePresence } from 'motion/react'
import { useState } from 'react'

import { Button } from '../components/Button.tsx'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { MotionSwitch } from '../components/MotionSwitch.tsx'
import { Page } from '../components/Page.tsx'
import { UpdateNotice } from '../components/UpdateNotice.tsx'
import { Wisps } from '../components/Wisps.tsx'
import { getRoleArt } from '../content/roleArt.ts'
import { uiText } from '../content/ui.ts'
import { useGameStore } from '../store/gameStore.ts'

export function HomeScreen() {
  const { app, home } = uiText
  const open = useGameStore((store) => store.open)
  const loaded = useGameStore((store) => store.loaded)
  const hasActiveGame = useGameStore((store) => store.game?.status === 'active')
  const [replacing, setReplacing] = useState(false)

  return (
    <Page backdrop={<Wisps />}>
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-md flex-col items-center justify-center gap-10 landscape:max-lg:max-w-3xl landscape:max-lg:flex-row">
        <header className="text-center">
          <img src={getRoleArt('werewolf')} alt="" className="mx-auto w-[min(11rem,38vh)]" />
          <h1 className="mt-4 font-display text-5xl font-extrabold">{app.title}</h1>
          <p className="mt-3 text-base text-balance text-text-2">{app.tagline}</p>
        </header>
        <nav className="flex w-full flex-col gap-3">
          <Button disabled={!loaded} onClick={() => (hasActiveGame ? setReplacing(true) : open('setup'))}>{home.new_game}</Button>
          <Button tone="secondary" disabled={!hasActiveGame} onClick={() => open('game')}>{home.continue_game}</Button>
          <Button tone="secondary" disabled={!loaded} onClick={() => open('history')}>{home.history}</Button>
          {/* an update may change the rules, so a game in progress is finished first */}
          <UpdateNotice postponed={!loaded || hasActiveGame} />
          <MotionSwitch />
          {loaded && !hasActiveGame && <p className="text-center text-sm text-text-2">{home.no_active_game}</p>}
        </nav>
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
