import { useLayoutEffect, useRef, useState, type ComponentProps, type PointerEvent } from 'react'

const ACTION_DELAY_MS = 300

type HoldSource = number | 'space'
interface CardHold {
  index: number
  source: HoldSource
}

type HoldHandlers = Pick<ComponentProps<'button'>,
  'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerLeave' | 'onPointerCancel' |
  'onLostPointerCapture' | 'onKeyDown' | 'onKeyUp' | 'onBlur'>

export function useCardReveal() {
  const [heldIndex, setHeldIndex] = useState<number | null>(null)
  // leaving the app hides the face without waiting for the card to turn back
  const [hideAtOnce, setHideAtOnce] = useState(false)
  const [seenCards, setSeenCards] = useState<ReadonlySet<number>>(() => new Set())
  const [actionsLocked, setActionsLocked] = useState(false)
  const held = useRef<CardHold | null>(null)
  const unlockAt = useRef(0)
  const unlockTimer = useRef<number | undefined>(undefined)
  const stage = useRef<HTMLDivElement>(null)

  function start(index: number, source: HoldSource) {
    if (held.current || document.hidden) return false
    held.current = { index, source }
    setHeldIndex(index)
    setHideAtOnce(false)
    setSeenCards((seen) => seen.has(index) ? seen : new Set([...seen, index]))
    return true
  }

  function release() {
    if (!held.current) return
    held.current = null
    setHeldIndex(null)
    unlockAt.current = performance.now() + ACTION_DELAY_MS
    setActionsLocked(true)
    window.clearTimeout(unlockTimer.current)
    unlockTimer.current = window.setTimeout(() => setActionsLocked(false), ACTION_DELAY_MS)
  }

  function releaseFrom(index: number, source: HoldSource) {
    if (held.current?.index === index && held.current.source === source) release()
  }

  function releaseOutside(index: number, event: PointerEvent<HTMLButtonElement>) {
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
    const { clientX, clientY, pointerId } = event
    if (clientX < left || clientX >= right || clientY < top || clientY >= bottom) {
      releaseFrom(index, pointerId)
    }
  }

  useLayoutEffect(() => {
    const area = stage.current
    const preventScroll = (event: WheelEvent) => event.preventDefault()
    area?.addEventListener('wheel', preventScroll, { passive: false })
    const hide = () => {
      setHideAtOnce(true)
      release()
    }
    window.addEventListener('blur', hide)
    document.addEventListener('visibilitychange', hide)
    return () => {
      area?.removeEventListener('wheel', preventScroll)
      window.removeEventListener('blur', hide)
      document.removeEventListener('visibilitychange', hide)
      window.clearTimeout(unlockTimer.current)
    }
  }, [])

  function canAct() {
    return !held.current && !document.hidden && performance.now() >= unlockAt.current
  }

  function getHoldHandlers(index: number): HoldHandlers {
    const stopPointer: HoldHandlers['onPointerUp'] = (event) => releaseFrom(index, event.pointerId)

    return {
      onPointerDown: (event) => {
        if (event.button !== 0) return
        if (!event.isPrimary || !start(index, event.pointerId)) {
          event.preventDefault()
          return
        }
        event.currentTarget.setPointerCapture(event.pointerId)
      },
      onPointerMove: (event) => releaseOutside(index, event),
      onPointerUp: stopPointer,
      onPointerLeave: stopPointer,
      onPointerCancel: stopPointer,
      onLostPointerCapture: stopPointer,
      onKeyDown: (event) => {
        if (event.key !== ' ') return
        event.preventDefault()
        if (!event.repeat) start(index, 'space')
      },
      onKeyUp: (event) => {
        if (event.key !== ' ') return
        event.preventDefault()
        releaseFrom(index, 'space')
      },
      onBlur: () => releaseFrom(index, 'space'),
    }
  }

  return { stage, heldIndex, hideAtOnce, seenCards, actionsLocked, getHoldHandlers, canAct }
}
