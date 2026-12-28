import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import { getActors, getInvalidReason, isActionComplete } from '../../core/night.ts'
import type { NightTurn } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { PlayerPicker } from './PlayerPicker.tsx'
import { StickyActions } from './StickyActions.tsx'

export function TargetPanel({ turn }: { turn: NightTurn }) {
  const { night, common, invalid } = uiText
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const [targetId, setTargetId] = useState<string | null>(null)
  const actorIds = getActors(state, turn).map((player) => player.id)
  const targetIds = targetId === null ? [] : [targetId]

  return (
    <>
      <h2 className="mb-3 text-base font-bold">{night.pick_target}</h2>
      <PlayerPicker
        selectedIds={targetIds}
        getProblem={(player) => {
          const reason = getInvalidReason(state, turn, player.id)
          return reason && invalid[reason]
        }}
        onSelect={(id) => setTargetId(id === targetId ? null : id)}
      />
      <StickyActions>
        <Button tone="secondary" onClick={() => dispatch({ type: 'skip_action', actorIds, data: { turn: turn.id } })}>
          {night.skip}
        </Button>
        <Button
          disabled={!isActionComplete(state, turn, { targetIds })}
          onClick={() => dispatch({ type: 'night_action', actorIds, targetIds, data: { turn: turn.id } })}
        >
          {common.confirm}
        </Button>
      </StickyActions>
    </>
  )
}
