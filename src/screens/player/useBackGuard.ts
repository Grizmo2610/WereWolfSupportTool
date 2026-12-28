import { useEffect, useEffectEvent } from 'react'

// keeps the Back button inside the app while a player holds the phone
export function useBackGuard(onBack: () => void) {
  const lock = useEffectEvent(onBack)

  useEffect(() => {
    function guard() {
      if (window.history.state?.guarded !== true) window.history.pushState({ guarded: true }, '')
    }
    function handleBack() {
      guard()
      lock()
    }
    function handleRestore(event: PageTransitionEvent) {
      if (event.persisted) handleBack()
    }
    guard()
    window.addEventListener('popstate', handleBack)
    window.addEventListener('pageshow', handleRestore)
    return () => {
      window.removeEventListener('popstate', handleBack)
      window.removeEventListener('pageshow', handleRestore)
    }
  }, [])
}
