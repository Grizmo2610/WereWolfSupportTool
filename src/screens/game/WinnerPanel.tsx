import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import type { Winner } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { StickyActions } from './StickyActions.tsx'

const WINNER_CLASSES: Record<Winner, string> = {
  village: 'border-village text-village',
  wolf: 'border-wolf text-wolf',
}

export function WinnerPanel({ winner }: { winner: Winner }) {
  const dispatch = useGameStore((store) => store.dispatch)

  return (
    <>
      <p className={`mt-8 rounded-2xl border-2 px-4 py-6 text-center font-display text-3xl font-extrabold ${WINNER_CLASSES[winner]}`}>
        {uiText.end[winner]}
      </p>
      <StickyActions>
        <Button className="col-span-2" onClick={() => dispatch({ type: 'end_game' })}>{uiText.end.finish}</Button>
      </StickyActions>
    </>
  )
}
