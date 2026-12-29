import { useEffectEvent, useLayoutEffect } from 'react'

import { platform } from '#platform'

export function usePrivateScreen(isPrivate: boolean, onPause: () => void) {
  const lock = useEffectEvent(onPause)

  useLayoutEffect(() => {
    if (!isPrivate) return
    platform.setPrivate(true)
    const stopListening = platform.listenForPause(() => lock())
    return () => {
      stopListening()
      platform.setPrivate(false)
    }
  }, [isPrivate])
}
