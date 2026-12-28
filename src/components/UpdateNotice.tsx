import { useRegisterSW } from 'virtual:pwa-register/react'

import { uiText } from '../content/ui.ts'
import { hasActiveGame } from '../storage/gameStorage.ts'
import { useGameStore } from '../store/gameStore.ts'
import { Button } from './Button.tsx'

// stays mounted while postponed, because mounting it is also what registers the service worker
export function UpdateNotice({ postponed }: { postponed: boolean }) {
  const { app } = uiText
  const { needRefresh: [hasUpdate], updateServiceWorker } = useRegisterSW()
  const load = useGameStore((store) => store.load)
  if (!hasUpdate || postponed) return null

  // the new version takes over every tab, so a game started in another tab is shown here instead
  async function update() {
    if (await hasActiveGame().catch(() => false)) await load()
    else await updateServiceWorker()
  }

  return (
    <aside role="status" className="w-full rounded-xl border border-line-strong bg-surface-2 p-4">
      <p className="text-base">{app.update_ready}</p>
      <Button className="mt-3 w-full" onClick={() => void update()}>{app.update}</Button>
    </aside>
  )
}
