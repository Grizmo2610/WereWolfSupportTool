import { useId, useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { canGiveClue, findGhost } from '../../core/day.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'

// an emoji can be made of several code points; older web views only count those
function countSymbols(text: string): number {
  return 'Segmenter' in Intl ? [...new Intl.Segmenter().segment(text)].length : [...text].length
}

export function GhostPanel() {
  const { ghost } = uiText
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const [clue, setClue] = useState('')
  const inputId = useId()
  const saved = state.day?.clue
  if (!findGhost(state)) return null
  if (saved !== undefined) return <p className="mb-6 text-base font-semibold">{format(ghost.saved, { clue: saved })}</p>
  if (!canGiveClue(state)) return null
  const symbol = clue.trim()

  return (
    <form
      className="mb-6 rounded-xl border border-line bg-surface-2 px-4 py-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (countSymbols(symbol) === 1) dispatch({ type: 'ghost_clue', data: { clue: symbol } })
      }}
    >
      <p className="text-base">{ghost.reminder}</p>
      <label htmlFor={inputId} className="mt-3 block text-sm font-semibold">{ghost.label}</label>
      <div className="mt-1 flex gap-2">
        <input
          id={inputId}
          value={clue}
          autoComplete="off"
          onChange={(event) => setClue(event.target.value)}
          className="min-h-12 w-20 rounded-lg border border-line-strong bg-elevated px-3 text-center text-2xl"
        />
        <Button type="submit" tone="secondary" disabled={countSymbols(symbol) !== 1}>{ghost.save}</Button>
      </div>
      <p className="mt-2 text-sm text-text-2">{ghost.hint}</p>
    </form>
  )
}
