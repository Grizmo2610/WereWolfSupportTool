import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import type { ChosenSide, NightTurn } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { StickyActions } from './StickyActions.tsx'

const SIDES: readonly ChosenSide[] = ['wolf', 'village']

export function SidePanel({ turn, actorIds }: { turn: NightTurn; actorIds: string[] }) {
  const { night, common } = uiText
  const dispatch = useGameStore((store) => store.dispatch)
  const [side, setSide] = useState<ChosenSide>()

  return (
    <>
      <h2 className="mb-3 text-base font-bold">{night.pick_side}</h2>
      <div className="grid grid-cols-2 gap-3">
        {SIDES.map((option) => (
          <Button key={option} tone={side === option ? 'primary' : 'secondary'} aria-pressed={side === option} onClick={() => setSide(option)}>
            {night[`side_${option}`]}
          </Button>
        ))}
      </div>
      <StickyActions>
        <Button
          className="col-span-2"
          disabled={side === undefined}
          onClick={() => dispatch({ type: 'night_action', actorIds, data: { turn: turn.id, side } })}
        >
          {common.confirm}
        </Button>
      </StickyActions>
    </>
  )
}
