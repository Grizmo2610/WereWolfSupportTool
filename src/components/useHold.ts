import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

type HoldSource = `pointer:${number}` | `key:${string}`

const HOLD_KEYS = [' ', 'Enter']
const RELEASE_EVENTS = ['pointerup', 'pointercancel', 'keyup'] as const
const PRESS_EVENTS = ['pointerdown', 'keydown'] as const
const LATE_CLICK_MS = 400

// the screen changes while the finger is still down, so lifting it must not press what appears there
function ignoreRelease() {
  const stopClick = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }
  // a new press belongs to the screen that is showing now
  const allowClicks = () => {
    window.removeEventListener('click', stopClick, true)
    PRESS_EVENTS.forEach((type) => window.removeEventListener(type, allowClicks, true))
  }
  const finish = () => {
    RELEASE_EVENTS.forEach((type) => window.removeEventListener(type, finish, true))
    PRESS_EVENTS.forEach((type) => window.addEventListener(type, allowClicks, true))
    window.setTimeout(allowClicks, LATE_CLICK_MS)
  }
  window.addEventListener('click', stopClick, true)
  RELEASE_EVENTS.forEach((type) => window.addEventListener(type, finish, true))
}

export function useHold(durationMs: number, onHold: () => void) {
  const [holding, setHolding] = useState(false)
  const source = useRef<HoldSource | null>(null)
  const timer = useRef<number | undefined>(undefined)

  function cancel() {
    window.clearTimeout(timer.current)
    source.current = null
    setHolding(false)
  }

  function start(newSource: HoldSource) {
    if (source.current !== null) return
    source.current = newSource
    setHolding(true)
    timer.current = window.setTimeout(() => {
      cancel()
      ignoreRelease()
      onHold()
    }, durationMs)
  }

  function cancelFrom(endedSource: HoldSource) {
    if (source.current === endedSource) cancel()
  }

  // touch keeps sending events to the pressed button, so leaving it is only visible in the coordinates
  function cancelOutside(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const insideX = event.clientX >= box.left && event.clientX <= box.right
    const insideY = event.clientY >= box.top && event.clientY <= box.bottom
    if (!insideX || !insideY) cancelFrom(`pointer:${event.pointerId}`)
  }

  useEffect(() => {
    function cancelHold() {
      window.clearTimeout(timer.current)
      source.current = null
      setHolding(false)
    }
    window.addEventListener('blur', cancelHold)
    document.addEventListener('visibilitychange', cancelHold)
    return () => {
      window.clearTimeout(timer.current)
      window.removeEventListener('blur', cancelHold)
      document.removeEventListener('visibilitychange', cancelHold)
    }
  }, [])

  const handlers = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button === 0) start(`pointer:${event.pointerId}`)
    },
    onPointerMove: cancelOutside,
    onPointerUp: (event: PointerEvent) => cancelFrom(`pointer:${event.pointerId}`),
    onPointerLeave: (event: PointerEvent) => cancelFrom(`pointer:${event.pointerId}`),
    onPointerCancel: (event: PointerEvent) => cancelFrom(`pointer:${event.pointerId}`),
    onKeyDown: (event: KeyboardEvent) => {
      if (!HOLD_KEYS.includes(event.key)) return
      event.preventDefault()
      if (!event.repeat) start(`key:${event.key}`)
    },
    onKeyUp: (event: KeyboardEvent) => cancelFrom(`key:${event.key}`),
    onBlur: cancel,
  }

  return { holding, handlers }
}
