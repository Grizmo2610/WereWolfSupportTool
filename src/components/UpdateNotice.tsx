import { useRegisterSW } from 'virtual:pwa-register/react'

import { uiText } from '../content/ui.ts'
import { Button } from './Button.tsx'

// stays mounted while postponed, because mounting it is also what registers the service worker
export function UpdateNotice({ postponed }: { postponed: boolean }) {
  const { app } = uiText
  const { needRefresh: [hasUpdate], updateServiceWorker } = useRegisterSW()
  if (!hasUpdate || postponed) return null

  return (
    <aside role="status" className="w-full rounded-xl border border-line-strong bg-surface-2 p-4">
      <p className="text-base">{app.update_ready}</p>
      <Button className="mt-3 w-full" onClick={() => void updateServiceWorker()}>{app.update}</Button>
    </aside>
  )
}
