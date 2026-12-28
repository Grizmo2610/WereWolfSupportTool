import { LazyMotion } from 'motion/react'
import { lazy, Suspense, useEffect } from 'react'

import { uiText } from './content/ui.ts'
import { GameScreen } from './screens/game/GameScreen.tsx'
import { HomeScreen } from './screens/HomeScreen.tsx'
import { SetupScreen } from './screens/setup/SetupScreen.tsx'
import { useGameStore } from './store/gameStore.ts'

const GalleryScreen = import.meta.env.DEV
  ? lazy(() => import('./screens/GalleryScreen.tsx').then((module) => ({ default: module.GalleryScreen })))
  : undefined

const SCREENS = { home: HomeScreen, setup: SetupScreen, game: GameScreen }
const loadMotionFeatures = () => import('./motionFeatures.ts').then((module) => module.default)

export function App() {
  const screen = useGameStore((store) => store.screen)
  const problem = useGameStore((store) => store.problem)
  const load = useGameStore((store) => store.load)

  useEffect(() => void load(), [load])

  if (GalleryScreen && window.location.hash === '#/gallery') {
    return <Suspense><GalleryScreen /></Suspense>
  }
  const Screen = SCREENS[screen]
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      {problem && <p role="alert" className="bg-danger/20 px-4 py-3 text-center text-sm">{uiText.app[problem]}</p>}
      <Screen />
    </LazyMotion>
  )
}
