import { AlsoWinners } from '../../components/AlsoWinners.tsx'
import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import type { Winner } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { StickyActions } from './StickyActions.tsx'

const NEUTRAL_CLASSES = 'border-neutral text-neutral'
const WINNER_CLASSES: Record<Winner, string> = {
  couple: NEUTRAL_CLASSES,
  twin: NEUTRAL_CLASSES,
  fool: NEUTRAL_CLASSES,
  solo_killer: NEUTRAL_CLASSES,
  cult_leader: NEUTRAL_CLASSES,
  lone_wolf: 'border-wolf text-wolf',
  silver_wolf: 'border-wolf text-wolf',
  village: 'border-village text-village',
  wolf: 'border-wolf text-wolf',
  arsonist: NEUTRAL_CLASSES,
  hoodlum: NEUTRAL_CLASSES,
  nobody: 'border-line-strong text-text',
}

export function WinnerPanel({ winner }: { winner: Winner }) {
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)

  return (
    <>
      <p className={`mt-8 rounded-2xl border-2 px-4 py-6 text-center font-display text-3xl font-extrabold ${WINNER_CLASSES[winner]}`}>
        {uiText.end[winner]}
      </p>
      <AlsoWinners state={state} />
      <StickyActions>
        <Button className="col-span-2" onClick={() => dispatch({ type: 'end_game' })}>{uiText.end.finish}</Button>
      </StickyActions>
    </>
  )
}
