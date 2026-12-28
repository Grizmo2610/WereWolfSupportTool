import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { listAlsoWinners } from '../../core/win.ts'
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
      <AlsoWinners />
      <StickyActions>
        <Button className="col-span-2" onClick={() => dispatch({ type: 'end_game' })}>{uiText.end.finish}</Button>
      </StickyActions>
    </>
  )
}

export function AlsoWinners() {
  const { state } = useGame()
  const names = listAlsoWinners(state).map((player) => player.name).join(', ')
  return names !== '' && <p className="mt-4 text-center text-lg font-semibold">{format(uiText.end.also_wins, { names })}</p>
}
