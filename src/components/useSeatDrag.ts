import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

const HOLD_MS = 300
const MOVE_TOLERANCE = 8
// reaches past the fixed bars that cover the top and bottom of the screen
const MAX_SCROLL_EDGE = 150
const MAX_SCROLL_STEP = 16

type Point = { x: number; y: number }

interface SeatDrag {
  id: string
  target: number
  left: number
  top: number
  width: number
}

export function useSeatDrag(onDrop: (from: number, to: number) => void, onLift: (id: string) => void) {
  const grid = useRef<HTMLOListElement>(null)
  const stopGesture = useRef<(() => void) | null>(null)
  const suppressClick = useRef(false)
  const [drag, setDrag] = useState<SeatDrag | null>(null)

  useEffect(() => () => stopGesture.current?.(), [])

  function start(event: ReactPointerEvent<HTMLButtonElement>, id: string, from: number) {
    if (!grid.current || !event.isPrimary || event.button !== 0 || stopGesture.current) return
    const list = grid.current
    suppressClick.current = false
    const pointerId = event.pointerId
    const origin = pointOf(event)
    const bounds = event.currentTarget.getBoundingClientRect()
    const offset = { x: origin.x - bounds.left, y: origin.y - bounds.top }
    const scroller = getScrollContainer(list)
    let point = origin
    let lastPoint: Point | null = null
    let lastScroll = -1
    let lifted = false
    let frame = 0

    function update() {
      const scrollPosition = scroller?.scrollTop ?? window.scrollY
      if (point === lastPoint && scrollPosition === lastScroll) return
      lastPoint = point
      lastScroll = scrollPosition
      const target = findSeat(list, point) ?? from
      setDrag({ id, target, left: point.x - offset.x, top: point.y - offset.y, width: bounds.width })
    }

    function scroll() {
      scrollAtEdge(scroller, point.y)
      update()
      frame = requestAnimationFrame(scroll)
    }

    const timer = window.setTimeout(() => {
      lifted = true
      suppressClick.current = true
      onLift(id)
      update()
      frame = requestAnimationFrame(scroll)
    }, HOLD_MS)

    function onMove(move: PointerEvent) {
      if (move.pointerId !== pointerId) return
      point = pointOf(move)
      if (!lifted && Math.hypot(point.x - origin.x, point.y - origin.y) > MOVE_TOLERANCE) stop()
    }

    function onTouchMove(move: TouchEvent) {
      if (lifted && move.cancelable) move.preventDefault()
    }

    function onRelease(release: PointerEvent) {
      if (release.pointerId !== pointerId) return
      if (lifted) onDrop(from, findSeat(list, pointOf(release)) ?? from)
      stop()
    }

    function onCancel(cancel: PointerEvent) {
      if (cancel.pointerId === pointerId) stop()
    }

    function onEscape(key: KeyboardEvent) {
      if (key.key !== 'Escape' || !lifted) return
      key.preventDefault()
      stop()
    }

    function stop() {
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onRelease)
      window.removeEventListener('pointercancel', onCancel)
      window.removeEventListener('keydown', onEscape)
      window.removeEventListener('blur', stop)
      list.removeEventListener('touchmove', onTouchMove)
      stopGesture.current = null
      if (lifted) setDrag(null)
    }

    stopGesture.current = stop
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onRelease)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('keydown', onEscape)
    window.addEventListener('blur', stop)
    list.addEventListener('touchmove', onTouchMove, { passive: false })
  }

  return { grid, drag, start, suppressClick }
}

function pointOf(event: { clientX: number; clientY: number }): Point {
  return { x: event.clientX, y: event.clientY }
}

// a point more than half a seat away from every seat is on none of them, such as the middle of the ring
function findSeat(grid: HTMLOListElement, point: Point): number | undefined {
  let closest: number | undefined
  let distance = Infinity
  Array.from(grid.children).forEach((seat, index) => {
    const { left, top, width, height } = seat.getBoundingClientRect()
    const x = Math.abs(point.x - (left + width / 2))
    const y = Math.abs(point.y - (top + height / 2))
    const next = Math.hypot(x, y)
    if (next < distance && x <= width && y <= height) {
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
