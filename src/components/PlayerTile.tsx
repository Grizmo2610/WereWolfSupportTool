const SEAT_COLORS = ['#22d3ee', '#ff6b6b', '#facc15', '#34d399', '#a78bfa', '#f472b6', '#fb923c', '#60a5fa']

interface PlayerTileProps {
  seat: number
  name: string
  note?: string
  selected?: boolean
  related?: boolean
  disabled?: boolean
  dead?: boolean
  onSelect?: () => void
}

export function PlayerTile({ seat, name, note, selected = false, related = false, disabled = false, dead = false, onSelect }: PlayerTileProps) {
  const color = SEAT_COLORS[(seat - 1) % SEAT_COLORS.length]
  const faded = dead || disabled

  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      className={`flex min-h-16 w-full items-center gap-3 rounded-xl border-2 bg-surface-2 px-3 py-2 text-left transition-[border-color,scale] duration-150 ease-out active:scale-[0.98] disabled:cursor-not-allowed ${selected ? 'border-primary' : related ? 'border-dashed border-primary' : 'border-line'}`}
    >
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-full border-2 text-base font-bold ${faded ? 'opacity-50' : ''}`}
        style={{ borderColor: color, color }}
      >
        {selected ? '\u2713' : seat}
      </span>
      <span className="min-w-0">
        <span className={`block text-base font-semibold break-words ${faded ? 'text-text-2/80' : ''} ${dead ? 'line-through' : ''}`}>
          {name}
        </span>
        {note && <span className="block text-xs text-text-2">{note}</span>}
      </span>
    </button>
  )
}
