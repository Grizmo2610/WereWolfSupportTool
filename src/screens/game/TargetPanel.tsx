import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { canConvert, getAskedNeighbors, getInvalidReason, isActionComplete } from '../../core/night.ts'
import type { NightTurn } from '../../core/types.ts'
import { useGame } from '../../store/useGame.ts'
import { PlayerPicker } from './PlayerPicker.tsx'
import { StickyActions } from './StickyActions.tsx'

interface TargetPanelProps {
  turn: NightTurn
  onConfirm: (targetIds: string[], convert?: true) => void
  onSkip: () => void
}

export function TargetPanel({ turn, onConfirm, onSkip }: TargetPanelProps) {
  const { night, common, invalid } = uiText
  const { state } = useGame()
  const [targetIds, setTargetIds] = useState<string[]>([])
  const [converting, setConverting] = useState(false)
  const { targetCount } = turn
  const [firstId] = targetIds
  const doubleBite = turn.id === 'wolf_pack' && targetCount === 2
  const heading = doubleBite ? night.pick_bite_targets
    : targetCount === 1 ? night.pick_target : format(night.pick_targets, { count: targetCount })
  const askedIds = turn.id === 'detective' && firstId !== undefined ? getAskedNeighbors(state, firstId) : []

  function toggle(id: string) {
    if (targetIds.includes(id)) setTargetIds(targetIds.filter((other) => other !== id))
    else if (doubleBite && firstId !== undefined) setTargetIds([firstId, id])
    else setTargetIds([...targetIds, id].slice(-targetCount))
  }

  return (
    <>
      {doubleBite && <p className="mb-4 rounded-xl border border-warning/50 bg-warning/10 px-4 py-3 font-semibold">{night.double_bite_hint}</p>}
      {canConvert(state, turn) && (
        <label className="mb-5 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-2 p-4">
          <input
            type="checkbox"
            checked={converting}
            onChange={(event) => setConverting(event.target.checked)}
            className="mt-0.5 size-6 shrink-0 accent-primary"
          />
          <span>
            <span className="block font-semibold">{night.use_convert}</span>
            <span className="mt-1 block text-sm text-text-2">{state.setup.delayedBites ? night.use_convert_hint : night.use_convert_hint_old}</span>
            {doubleBite && <span className="mt-1 block text-sm text-text-2">{night.convert_first_hint}</span>}
          </span>
        </label>
      )}
      <h2 className="mb-3 text-base font-bold">{heading}</h2>
      <PlayerPicker
        selectedIds={targetIds}
        relatedIds={askedIds}
        getProblem={(player) => {
          const reason = getInvalidReason(state, turn, player.id)
          return reason && invalid[reason]
        }}
        getNote={(player) => {
          if (doubleBite && converting && player.id === firstId) return night.convert_first_note
          return askedIds.includes(player.id) ? night.neighbor : undefined
        }}
        onSelect={toggle}
      />
      <StickyActions>
        {!turn.required && <Button tone="secondary" onClick={onSkip}>{night.skip}</Button>}
        <Button
          className={turn.required ? 'col-span-2' : ''}
          disabled={!isActionComplete(state, turn, { targetIds })}
          onClick={() => onConfirm(targetIds, converting || undefined)}
        >
          {common.confirm}
        </Button>
      </StickyActions>
    </>
  )
}
