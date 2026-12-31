import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import type { NightTurn, TamingDirection } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { StickyActions } from './StickyActions.tsx'

const DIRECTIONS: readonly TamingDirection[] = ['left', 'right']

export function DirectionPanel({ turn, actorIds }: { turn: NightTurn; actorIds: string[] }) {
  const { night, common } = uiText
  const dispatch = useGameStore((store) => store.dispatch)
  const [direction, setDirection] = useState<TamingDirection>()

  return (
    <>
      <h2 className="mb-3 text-base font-bold">{night.pick_direction}</h2>
      <div className="grid grid-cols-2 gap-3">
        {DIRECTIONS.map((option) => (
          <Button key={option} tone={direction === option ? 'primary' : 'secondary'} aria-pressed={direction === option} onClick={() => setDirection(option)}>
            {night[`side_${option}`]}
          </Button>
        ))}
      </div>
      <StickyActions>
        <Button tone="secondary" onClick={() => dispatch({ type: 'skip_action', actorIds, data: { turn: turn.id } })}>{night.skip}</Button>
        <Button
          disabled={direction === undefined}
          onClick={() => dispatch({ type: 'night_action', actorIds, data: { turn: turn.id, direction } })}
        >
          {common.confirm}
        </Button>
      </StickyActions>
    </>
  )
}
