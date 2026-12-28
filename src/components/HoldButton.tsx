import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

const HOLD_MS = 1000
const RING_RADIUS = 13
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

interface HoldButtonProps {
  label: string
  onHold: () => void
}

export function HoldButton({ label, onHold }: HoldButtonProps) {
  const [holding, setHolding] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  function start() {
    window.clearTimeout(timer.current)
    setHolding(true)
    timer.current = window.setTimeout(() => {
      setHolding(false)
      onHold()
    }, HOLD_MS)
  }

  function stop() {
    window.clearTimeout(timer.current)
    setHolding(false)
  }

  function startFromKeyboard(event: KeyboardEvent) {
    if (event.key !== ' ' && event.key !== 'Enter') return
    event.preventDefault()
    if (!event.repeat) start()
  }

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <button
      type="button"
      className="flex min-h-14 w-full touch-none items-center justify-center gap-3 rounded-xl border border-line-strong bg-elevated px-5 text-base font-semibold select-none"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={startFromKeyboard}
      onKeyUp={stop}
      onBlur={stop}
      onContextMenu={(event) => event.preventDefault()}
    >
      <svg viewBox="0 0 32 32" className="size-8 -rotate-90" aria-hidden="true">
        <circle cx="16" cy="16" r={RING_RADIUS} fill="none" strokeWidth="3" className="stroke-line-strong" />
        <circle
          cx="16"
          cy="16"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="3"
          strokeDasharray={RING_LENGTH}
          className="stroke-primary"
          style={{
            strokeDashoffset: holding ? 0 : RING_LENGTH,
            transition: holding ? `stroke-dashoffset ${HOLD_MS}ms linear` : 'none',
          }}
        />
      </svg>
      {label}
    </button>
  )
}
