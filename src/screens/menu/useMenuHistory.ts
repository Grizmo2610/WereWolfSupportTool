import { useEffect, useEffectEvent, useId } from 'react'

import { platform } from '#platform'

// The browser history entry is scoped to the current menu screen or host dialog.
export function useMenuHistory(close: () => void, closeDetail?: () => void) {
  const id = useId()
  const goBack = useEffectEvent(() => {
    if (closeDetail) {
      closeDetail()
      pushEntry(id)
    } else {
      close()
    }
  })

  useEffect(() => {
    if (platform.isApp) return
    pushEntry(id)
    window.addEventListener('popstate', goBackFromHistory)
    return () => window.removeEventListener('popstate', goBackFromHistory)

    function goBackFromHistory() {
      goBack()
    }
  }, [id])

  return () => {
    if (!platform.isApp && window.history.state?.menuEntry === id) window.history.back()
    else close()
  }
}

function pushEntry(id: string) {
  if (window.history.state?.menuEntry !== id) window.history.pushState({ ...window.history.state, menuEntry: id }, '')
}
