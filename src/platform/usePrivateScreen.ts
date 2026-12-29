import { useEffect } from 'react'

import { platform } from '#platform'

export function usePrivateScreen(isPrivate = true) {
  useEffect(() => {
    if (!isPrivate) return
    platform.setPrivate(true)
    return () => platform.setPrivate(false)
  }, [isPrivate])
}
