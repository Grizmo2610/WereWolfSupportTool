import { LazyMotion, MotionConfig } from 'motion/react'
import { lazy, Suspense, useEffect, useSyncExternalStore } from 'react'

import { useGameSounds } from './audio/useGameSounds.ts'
import { Button } from './components/Button.tsx'
import { uiText } from './content/ui.ts'
import { platform } from '#platform'
import { GameScreen } from './screens/game/GameScreen.tsx'
import { HistoryScreen } from './screens/HistoryScreen.tsx'
import { HomeScreen } from './screens/HomeScreen.tsx'
import { AlbumScreen } from './screens/menu/AlbumScreen.tsx'
import { GuideScreen } from './screens/menu/GuideScreen.tsx'
import { SettingsScreen } from './screens/menu/SettingsScreen.tsx'
import { SetupScreen } from './screens/setup/SetupScreen.tsx'
import { useGameStore } from './store/gameStore.ts'
import { useMotionStore } from './store/motionStore.ts'
import { useSettingsStore } from './store/settingsStore.ts'

const GalleryScreen = import.meta.env.DEV
  ? lazy(() => import('./screens/GalleryScreen.tsx').then((module) => ({ default: module.GalleryScreen })))
  : undefined
const OnlineScreen = lazy(() => import('./screens/online/OnlineScreen.tsx'))

const SCREENS = {
  home: HomeScreen, setup: SetupScreen, game: GameScreen, history: HistoryScreen,
  guide: GuideScreen, album: AlbumScreen, settings: SettingsScreen, online: OnlineScreen,
}
const loadMotionFeatures = () => import('./motionFeatures.ts').then((module) => module.default)

function subscribeToLocation(notify: () => void) {
  window.addEventListener('hashchange', notify)
  window.addEventListener('popstate', notify)
  return () => {
    window.removeEventListener('hashchange', notify)
    window.removeEventListener('popstate', notify)
  }
}

const getHash = () => window.location.hash

export function App() {
  const screen = useGameStore((store) => store.screen)
  const problem = useGameStore((store) => store.problem)
  const covered = useGameStore((store) => store.covered)
  const load = useGameStore((store) => store.load)
  const reducedMotion = useMotionStore((store) => store.reduced)
  const hash = useSyncExternalStore(subscribeToLocation, getHash)
  const isOnline = screen === 'online' || hash === '#/phong' || hash.startsWith('#/phong/')

  const scenery = useSettingsStore((store) => store.scenery)
  useGameSounds()

  const isPlaying = useGameStore((store) => store.screen === 'game' && store.game?.status === 'active')

  useEffect(() => void load(), [load])
  useEffect(() => platform.setScreenAwake(isPlaying && !isOnline), [isPlaying, isOnline])

  if (GalleryScreen && hash === '#/gallery') {
    return <Suspense><GalleryScreen /></Suspense>
  }
  if (!isOnline && problem === 'changed_elsewhere') {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 text-center">
        <p role="alert" className="text-lg">{uiText.app.changed_elsewhere}</p>
        <Button onClick={() => window.location.reload()}>{uiText.app.reload}</Button>
      </main>
    )
  }
  const Screen = SCREENS[isOnline ? 'online' : screen]
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
        {!isOnline && problem && <p role="alert" className="bg-danger/20 px-4 py-3 text-center text-sm">{uiText.app[problem]}</p>}
        {/* dragging selected text or an image would cancel a press on a card or a seat */}
        {/* an open dialog does not inherit visibility, so it is covered on its own */}
        <div
          className={covered && !isOnline ? 'invisible [&_dialog]:invisible' : undefined}
          data-scenery={scenery ? 'on' : 'off'}
          onDragStart={(event) => event.preventDefault()}
        >
          <Suspense fallback={<p role="status" className="p-6 text-center">{uiText.online.loading}</p>}><Screen /></Suspense>
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}
