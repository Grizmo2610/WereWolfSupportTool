import { useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { useState, type CSSProperties } from 'react'

import { format } from '../content/format.ts'
import { uiText } from '../content/ui.ts'
import { getNeighbors, moveSeat } from '../core/seats.ts'
import { Button } from './Button.tsx'
import { getSeatRingStyle, SPARSE_RING_LIMIT } from './seatRing.ts'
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

interface SeatArrangerProps {
  players: readonly SeatPlayer[]
  onChange: (order: string[]) => void
}

export function SeatArranger({ players, onChange }: SeatArrangerProps) {
  const { seats, host } = uiText
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const reducedMotion = useReducedMotion()
  const order = players.map(({ id }) => id)
  const byId = new Map(players.map((player, index) => [player.id, { ...player, seat: index + 1 }]))
  const selected = selectedId === null ? undefined : byId.get(selectedId)
  const neighbors = selected ? getNeighbors(order, selected.id, (id) => byId.get(id)?.isAlive === true) : []
  const { grid, drag, start, suppressClick } = useSeatDrag(move, setSelectedId)
  const preview = drag ? moveSeat(order, order.indexOf(drag.id), drag.target) : order
  const layoutOrder = preview.join(',')
  const lifted = drag && byId.get(drag.id)
  const canMove = selected !== undefined && players.length > 1 && !drag

  function move(from: number, to: number) {
    if (from !== to) onChange(moveSeat(order, from, to))
  }

  function moveSelected(step: number) {
    if (selected) move(selected.seat - 1, (selected.seat - 1 + step + order.length) % order.length)
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-text-2">{seats.instructions}</p>
      <div className="sticky top-0 z-10 flex flex-col gap-2 rounded-xl border border-line bg-elevated p-2 sm:flex-row sm:items-center sm:justify-between">
        <p role="status" className="px-1 text-sm font-semibold lg:min-w-0 lg:wrap-anywhere">
          {selected ? format(seats.selected, { name: selected.name, seat: selected.seat }) : seats.none_selected}
        </p>
        <div className="grid grid-cols-2 gap-2 lg:shrink-0">
          <Button tone="secondary" className="px-2!" disabled={!canMove} onClick={() => moveSelected(-1)}>{seats.previous}</Button>
          <Button tone="secondary" className="px-2!" disabled={!canMove} onClick={() => moveSelected(1)}>{seats.next}</Button>
        </div>
      </div>
      <ol
        ref={grid}
        className="seat-arrangement grid auto-rows-fr grid-cols-2 gap-2 sm:grid-cols-3"
        data-dense={players.length > SPARSE_RING_LIMIT || undefined}
        style={{ '--seat-count': players.length } as CSSProperties}
      >
        {preview.map((id, index) => {
          const player = byId.get(id)!
          const isSelected = selectedId === id
          const isNeighbor = neighbors.includes(id)
          const isLifted = drag?.id === id

          return (
            <li key={id} style={getSeatRingStyle(index, players.length)} className={isLifted ? 'rounded-xl border border-dashed border-primary bg-primary/10' : ''}>
              <m.button
                type="button"
                layout={reducedMotion ? false : 'position'}
                layoutDependency={layoutOrder}
                aria-pressed={isSelected}
                className={`flex h-full min-h-24 w-full cursor-grab flex-col items-start justify-center rounded-xl border-2 px-3 py-2 text-left select-none [-webkit-touch-callout:none] active:cursor-grabbing lg:min-h-0 lg:items-center lg:px-1 lg:py-0.5 lg:text-center ${isSelected ? 'border-primary bg-primary/10 lg:bg-primary/20' : isNeighbor ? 'border-primary bg-surface-2' : 'border-line bg-surface-2 hover:border-line-strong'} ${isLifted ? 'invisible' : ''}`}
                onPointerDown={(event) => start(event, id, player.seat - 1)}
                onContextMenu={(event) => event.preventDefault()}
                onClick={(event) => {
                  if (event.detail === 0 || !suppressClick.current) setSelectedId(id)
                }}
              >
                <SeatLabel player={player} count={players.length} />
                {isNeighbor && <span className="sr-only">{seats.neighbor}</span>}
                {!player.isAlive && <span className="text-xs text-danger">{host.dead}</span>}
              </m.button>
            </li>
          )
        })}
      </ol>
      {lifted && drag && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 flex min-h-24 flex-col justify-center rounded-xl border-2 border-primary bg-elevated px-3 py-2 shadow-xl shadow-night/60 lg:h-20 lg:min-h-0 lg:items-center lg:px-1 lg:py-0.5 lg:text-center"
          style={{ left: drag.left, top: drag.top, width: drag.width }}
        >
          <SeatLabel player={lifted} count={players.length} />
        </div>
      )}
    </div>
  )
}

function SeatLabel({ player, count }: { player: SeatPlayer & { seat: number }; count: number }) {
  const { seat, name } = player
  const isEndpoint = count > 1 && (seat === 1 || seat === count)
  const color = SEAT_COLORS[(seat - 1) % SEAT_COLORS.length]

  return (
    <>
      <span className={`flex items-center gap-2 text-sm font-semibold lg:leading-5 ${color}`}>
        {format(uiText.common.seat, { seat })}
        {isEndpoint && (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4 text-primary lg:hidden">
            <path d="M10 13a4 4 0 0 0 6 .5l4-4a4 4 0 0 0-5.5-5.5L12 6.5m2 4.5a4 4 0 0 0-6-.5l-4 4a4 4 0 0 0 5.5 5.5L12 17.5" />
          </svg>
        )}
      </span>
      <span title={name} className={`max-w-full font-semibold wrap-anywhere lg:text-sm lg:leading-4 ${player.isAlive ? 'lg:line-clamp-3' : 'lg:line-clamp-2'}`}>{name}</span>
      {seat === count && count > 1 && <span className="text-xs text-primary lg:hidden">{uiText.seats.wrap}</span>}
    </>
  )
}
