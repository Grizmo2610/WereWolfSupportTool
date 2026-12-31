import { useEffect, useEffectEvent, useId } from 'react'

import { platform } from '#platform'

// The browser history entry is scoped to the current menu screen or host dialog.
export function useMenuHistory(close: () => void, closeDetail?: () => void, enabled = true) {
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
    if (platform.isApp || !enabled) return
    pushEntry(id)
    window.addEventListener('popstate', goBackFromHistory)
    return () => window.removeEventListener('popstate', goBackFromHistory)

    function goBackFromHistory() {
      // only a dialog opened on top of this one was closed
      if (window.history.state?.menuEntry === id) return
      goBack()
    }
  }, [id, enabled])

  return () => {
    if (!platform.isApp && window.history.state?.menuEntry === id) window.history.back()
    else close()
  }
}

// for a dialog that has to go at once, without waiting for the history
export function dropMenuEntry() {
  if (!platform.isApp && window.history.state?.menuEntry) window.history.back()
}

function pushEntry(id: string) {
  if (window.history.state?.menuEntry !== id) window.history.pushState({ ...window.history.state, menuEntry: id }, '')
}
