import { useEffect, useRef } from 'react'

const WISPS = [1, 2, 3, 4, 5, 6]

export function Wisps() {
  const layer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = layer.current
    function updateVisibility() {
      element?.toggleAttribute('data-paused', document.hidden)
    }

    updateVisibility()
    document.addEventListener('visibilitychange', updateVisibility)
    return () => document.removeEventListener('visibilitychange', updateVisibility)
  }, [])

  return (
    <div ref={layer} aria-hidden="true" className="wisps pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {WISPS.map((wisp) => <span key={wisp} />)}
    </div>
  )
}
