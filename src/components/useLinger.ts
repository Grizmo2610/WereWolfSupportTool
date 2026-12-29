import { useEffect, useState } from 'react'

// stays true for a while after `open` turns false, so the content can finish its closing motion
export function useLinger(open: boolean, duration: number): boolean {
  const [shown, setShown] = useState(open)
  if (open && !shown) setShown(true)

  useEffect(() => {
    if (open || !shown) return
    const timer = window.setTimeout(() => setShown(false), duration)
    return () => window.clearTimeout(timer)
  }, [open, shown, duration])

  return open || shown
}
