import { lazy, Suspense } from 'react'

import { HomeScreen } from './screens/HomeScreen.tsx'

const GalleryScreen = import.meta.env.DEV
  ? lazy(() => import('./screens/GalleryScreen.tsx').then((module) => ({ default: module.GalleryScreen })))
  : undefined

export function App() {
  if (GalleryScreen && window.location.hash === '#/gallery') {
    return <Suspense><GalleryScreen /></Suspense>
  }
  return <HomeScreen />
}
