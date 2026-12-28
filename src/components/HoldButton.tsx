import { useHold } from './useHold.ts'

const HOLD_MS = 1000
const RING_SIZE = 32
const RING_STROKE = 3
const RING_RADIUS = 13
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

const RING_PROPS = { cx: RING_SIZE / 2, cy: RING_SIZE / 2, r: RING_RADIUS, fill: 'none', strokeWidth: RING_STROKE }

interface HoldButtonProps {
  label: string
  onHold: () => void
}

export function HoldButton({ label, onHold }: HoldButtonProps) {
  const { holding, handlers } = useHold(HOLD_MS, onHold)

  return (
    <button
      type="button"
      className={`flex min-h-14 w-full touch-none items-center justify-center gap-3 rounded-xl border bg-elevated px-5 text-base font-semibold select-none ${holding ? 'border-primary' : 'border-line-strong'}`}
      onContextMenu={(event) => event.preventDefault()}
      {...handlers}
    >
      <svg viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} className="size-8 -rotate-90 motion-reduce:hidden" aria-hidden="true">
        <circle {...RING_PROPS} className="stroke-line-strong" />
        <circle
          {...RING_PROPS}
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
