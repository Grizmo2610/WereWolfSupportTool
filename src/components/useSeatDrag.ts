import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

import { useMotionStore } from '../store/motionStore.ts'

const TOUCH_HOLD_MS = 150
const MOUSE_TOLERANCE = 4
const TOUCH_TOLERANCE = 8
const SETTLE_MS = 240
// reaches past the fixed bars that cover the top and bottom of the screen
const MAX_SCROLL_EDGE = 150
const MAX_SCROLL_STEP = 16

type Point = { x: number; y: number }

interface SeatDrag {
  id: string
  target: number
  width: number
  height: number
}

export function useSeatDrag(onDrop: (from: number, to: number) => void) {
  const grid = useRef<HTMLOListElement>(null)
  const lifted = useRef<HTMLDivElement>(null)
  const position = useRef<Point>({ x: 0, y: 0 })
  const stopGesture = useRef<(() => void) | null>(null)
  const settling = useRef<Animation | null>(null)
  const [drag, setDrag] = useState<SeatDrag | null>(null)

  useEffect(() => () => stopGesture.current?.(), [])

  // the tile follows the pointer without a render, so it never trails behind
  function place(point: Point) {
    position.current = point
    if (lifted.current) lifted.current.style.transform = toTransform(point)
  }

  function attach(element: HTMLDivElement | null) {
    lifted.current = element
    if (element) element.style.transform = toTransform(position.current)
  }

  function start(event: ReactPointerEvent<HTMLElement>, id: string, from: number, atOnce: boolean) {
    if (!grid.current || !event.isPrimary || event.button !== 0 || stopGesture.current) return
    // a tile can be picked up again before the last one has landed
    if (settling.current) {
      settling.current.onfinish = null
      settling.current.cancel()
      settling.current = null
      setDrag(null)
    }
    const list = grid.current
    const isMouse = event.pointerType === 'mouse'
    const pointerId = event.pointerId
    const origin = pointOf(event)
    const bounds = list.children[from]!.getBoundingClientRect()
    const offset = { x: origin.x - bounds.left, y: origin.y - bounds.top }
    const scroller = getScrollContainer(list)
    let point = origin
    let target = from
    let isLifted = false
    let frame = 0

    function follow() {
      scrollAtEdge(scroller, point.y)
      place({ x: point.x - offset.x, y: point.y - offset.y })
      const next = findSeat(list, point) ?? from
      if (next !== target) {
        target = next
        setDrag({ id, target, width: bounds.width, height: bounds.height })
      }
      frame = requestAnimationFrame(follow)
    }

    function lift() {
      if (isLifted) return
      isLifted = true
      place({ x: point.x - offset.x, y: point.y - offset.y })
      setDrag({ id, target, width: bounds.width, height: bounds.height })
      frame = requestAnimationFrame(follow)
    }

    const timer = isMouse || atOnce ? undefined : window.setTimeout(lift, TOUCH_HOLD_MS)
    if (!isMouse && atOnce) lift()

    function onMove(move: PointerEvent) {
      if (move.pointerId !== pointerId) return
      point = pointOf(move)
      if (isLifted) return
      const distance = Math.hypot(point.x - origin.x, point.y - origin.y)
      if (isMouse && distance > MOUSE_TOLERANCE) lift()
      else if (!isMouse && distance > TOUCH_TOLERANCE) stop()
    }

    function onTouchMove(move: TouchEvent) {
      if (isLifted && move.cancelable) move.preventDefault()
    }

    function onRelease(release: PointerEvent) {
      if (release.pointerId !== pointerId) return
      if (isLifted) {
        // the pointer may have moved since the last frame
        target = findSeat(list, pointOf(release)) ?? from
        setDrag({ id, target, width: bounds.width, height: bounds.height })
        onDrop(from, target)
      }
      stop()
    }

    function cancel() {
      target = from
      if (isLifted) setDrag({ id, target, width: bounds.width, height: bounds.height })
      stop()
    }

    function onCancel(event: PointerEvent) {
      if (event.pointerId === pointerId) cancel()
    }

    function onEscape(key: KeyboardEvent) {
      if (key.key !== 'Escape' || !isLifted) return
      key.preventDefault()
      cancel()
    }

    function stop() {
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onRelease)
      window.removeEventListener('pointercancel', onCancel)
      window.removeEventListener('keydown', onEscape)
      window.removeEventListener('blur', cancel)
      list.removeEventListener('touchmove', onTouchMove)
      stopGesture.current = null
      if (isLifted) settle(list.children[target])
    }

    stopGesture.current = stop
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onRelease)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('keydown', onEscape)
    window.addEventListener('blur', cancel)
    list.addEventListener('touchmove', onTouchMove, { passive: false })
  }

  function settle(seat: Element | undefined) {
    const element = lifted.current
    if (!element || !seat) {
      setDrag(null)
      return
    }
    const { left, top } = seat.getBoundingClientRect()
    const animation = element.animate(
      [{ transform: toTransform(position.current) }, { transform: `translate3d(${left}px, ${top}px, 0)` }],
      { duration: useMotionStore.getState().reduced ? 0 : SETTLE_MS, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' },
    )
    settling.current = animation
    animation.onfinish = () => {
      settling.current = null
      setDrag(null)
    }
  }

  return { grid, attach, drag, start }
}

function toTransform({ x, y }: Point): string {
  return `translate3d(${x}px, ${y}px, 0) scale(1.04)`
}

function pointOf(event: { clientX: number; clientY: number }): Point {
  return { x: event.clientX, y: event.clientY }
}

// a drop further than one seat outside the grid changes nothing
function findSeat(grid: HTMLOListElement, point: Point): number | undefined {
  const area = grid.getBoundingClientRect()
  const margin = grid.children[0]!.getBoundingClientRect().height
  if (point.x < area.left - margin || point.x > area.right + margin || point.y < area.top - margin || point.y > area.bottom + margin) {
    return undefined
  }
  let closest = 0
  let distance = Infinity
  Array.from(grid.children).forEach((seat, index) => {
    const { left, top, width, height } = seat.getBoundingClientRect()
    const next = Math.hypot(point.x - (left + width / 2), point.y - (top + height / 2))
    if (next < distance) {
      distance = next
      closest = index
    }
  })
  return closest
}

function getScrollContainer(element: HTMLElement): HTMLElement | null {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (['auto', 'scroll'].includes(getComputedStyle(parent).overflowY)) return parent
  }
  return null
}

function scrollAtEdge(scroller: HTMLElement | null, y: number) {
  const bounds = scroller?.getBoundingClientRect()
  const top = bounds?.top ?? 0
  const bottom = bounds?.bottom ?? window.innerHeight
  const edge = Math.min(MAX_SCROLL_EDGE, (bottom - top) / 4)
  const distance = Math.max(0, edge - (y - top)) - Math.max(0, edge - (bottom - y))
  if (distance === 0) return
  const step = Math.max(-MAX_SCROLL_STEP, Math.min(MAX_SCROLL_STEP, -distance / 4))
  if (scroller) scroller.scrollTop += step
  else window.scrollBy(0, step)
}
