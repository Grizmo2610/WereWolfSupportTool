import * as m from 'motion/react-m'
import type { KeyboardEvent, PointerEvent } from 'react'

import { format } from '../content/format.ts'
import { uiText } from '../content/ui.ts'
import { moveSeat } from '../core/seats.ts'
import { useMotionStore } from '../store/motionStore.ts'
import { useSeatDrag } from './useSeatDrag.ts'

export interface SeatPlayer {
  id: string
  name: string
  isAlive: boolean
}

const SEAT_COLORS = [
  'text-primary', 'text-danger', 'text-warning', 'text-success',
  'text-neutral', 'text-violet', 'text-blue', 'text-text-2',
]
const KEY_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }
const MAKE_ROOM = { type: 'spring', duration: 0.4, bounce: 0.1 } as const

interface SeatArrangerProps {
  players: readonly SeatPlayer[]
  onChange: (order: string[]) => void
}

export function SeatArranger({ players, onChange }: SeatArrangerProps) {
  const { seats } = uiText
  const reducedMotion = useMotionStore((store) => store.reduced)
  const order = players.map(({ id }) => id)
  const byId = new Map(players.map((player) => [player.id, player]))
  const { grid, attach, drag, start } = useSeatDrag(move)
  const preview = drag ? moveSeat(order, order.indexOf(drag.id), drag.target) : order
  const layoutOrder = preview.join(',')
  const lifted = drag && byId.get(drag.id)

  function move(from: number, to: number) {
    if (from !== to) onChange(moveSeat(order, from, to))
  }

  function moveWithKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = KEY_STEPS[event.key]
    if (step === undefined || drag) return
    event.preventDefault()
    const button = event.currentTarget
    move(index, (index + step + order.length) % order.length)
    // moving the tile in the list drops its focus
    requestAnimationFrame(() => button.focus())
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-text-2">{seats.instructions}</p>
      {/* a double click would select text, and dragging that text would cancel every later drag */}
      <ol ref={grid} onMouseDown={(event) => event.preventDefault()} className="grid select-none [-webkit-touch-callout:none] auto-rows-fr grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {preview.map((id, index) => {
          const player = byId.get(id)!
          const isLifted = drag?.id === id

          return (
            // the slot takes the press, because the tile may still be sliding into it
            <li
              key={id}
              className={`relative cursor-grab rounded-xl active:cursor-grabbing ${isLifted ? 'outline-2 -outline-offset-2 outline-primary/60 outline-dashed' : ''}`}
              onPointerDown={(event) => start(event, id, index, isOnGrip(event))}
              onContextMenu={(event) => event.preventDefault()}
            >
              <m.div
                layout={reducedMotion ? false : 'position'}
                layoutDependency={layoutOrder}
                transition={MAKE_ROOM}
                className={`relative h-full ${isLifted ? 'invisible' : ''}`}
              >
                <button
                  type="button"
                  className="flex h-full min-h-20 w-full cursor-[inherit] flex-col items-start justify-center rounded-xl border-2 border-line bg-surface-2 px-3 py-2 text-left transition-colors hover:border-line-strong"
                  onKeyDown={(event) => moveWithKeys(event, index)}
                >
                  <SeatLabel player={player} seat={index + 1} count={players.length} />
                </button>
                <span aria-hidden="true" className="absolute top-0 right-0 grid size-11 place-items-center text-text-2"><GripIcon /></span>
              </m.div>
              <span data-grip aria-hidden="true" className="absolute top-0 right-0 z-10 size-11 touch-none" />
            </li>
          )
        })}
      </ol>
      {lifted && drag && (
        <div
          ref={attach}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-50 flex flex-col items-start justify-center rounded-xl border-2 border-primary bg-elevated px-3 py-2 shadow-xl shadow-night/60"
          style={{ width: drag.width, height: drag.height }}
        >
          <SeatLabel player={lifted} seat={drag.target + 1} count={players.length} />
          <span className="absolute top-0 right-0 grid size-11 place-items-center text-primary"><GripIcon /></span>
        </div>
      )}
    </div>
  )
}

function isOnGrip(event: PointerEvent): boolean {
  return event.target instanceof Element && event.target.closest('[data-grip]') !== null
}

function SeatLabel({ player, seat, count }: { player: SeatPlayer; seat: number; count: number }) {
  return (
    <>
      <span className={`text-sm font-semibold ${SEAT_COLORS[(seat - 1) % SEAT_COLORS.length]}`}>
        {format(uiText.common.seat, { seat })}
      </span>
      <span className="max-w-full font-semibold wrap-anywhere">{player.name}</span>
      {!player.isAlive && <span className="text-xs text-danger">{uiText.host.dead}</span>}
      {seat === count && count > 1 && <span className="text-xs text-primary">{uiText.seats.wrap}</span>}
    </>
  )
}

function GripIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-5">
      {[6, 12, 18].map((y) => [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />))}
    </svg>
  )
}
