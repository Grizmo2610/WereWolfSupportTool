import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { canConvert, canExtraBite, getAskedNeighbors, getInvalidReason, isActionComplete, listDoused } from '../../core/night.ts'
import type { NightActionData, NightTurn } from '../../core/types.ts'
import { useGame } from '../../store/useGame.ts'
import { PlayerPicker } from './PlayerPicker.tsx'
import { StickyActions } from './StickyActions.tsx'

interface TargetPanelProps {
  turn: NightTurn
  onConfirm: (targetIds: string[], data: NightActionData) => void
  onSkip: () => void
}

export function TargetPanel({ turn, onConfirm, onSkip }: TargetPanelProps) {
  const { night, common, invalid } = uiText
  const { state } = useGame()
  const [targetIds, setTargetIds] = useState<string[]>([])
  const [converting, setConverting] = useState(false)
  const [extraBiteEnabled, setExtraBiteEnabled] = useState(false)
  const [extraTargetId, setExtraTargetId] = useState<string>()
  const [burning, setBurning] = useState(false)
  const dousedNames = turn.kind === 'arson' ? listDoused(state).map(({ name }) => name).join(', ') : ''
  const { targetCount } = turn
  const [firstId] = targetIds
  const extraBiteAvailable = canExtraBite(state, turn)
  const pickingExtraBite = extraBiteAvailable && extraBiteEnabled
  const canPickExtraBite = targetIds.length === targetCount
  const extraBite = pickingExtraBite && canPickExtraBite ? extraTargetId : undefined
  const complete = isActionComplete(state, turn, { targetIds: burning ? [] : targetIds, extraBite, burn: burning })
  const doubleBite = turn.id === 'wolf_pack' && targetCount === 2
  const readsNeighbors = turn.id === 'detective' || turn.id === 'trail_reader'
  const heading = turn.id === 'trail_reader' ? night.pick_trail_middle
    : turn.id === 'stand_in' ? night.pick_stand_in_target
    : turn.id === 'silver_wolf' ? night.pick_silver_wolf_target
    : doubleBite ? night.pick_bite_targets
    : targetCount === 1 ? night.pick_target : format(night.pick_targets, { count: targetCount })
  const askedIds = readsNeighbors && firstId !== undefined ? getAskedNeighbors(state, firstId) : []

  function targetProblem(id: string) {
    const reason = getInvalidReason(state, turn, id)
    return reason && invalid[reason]
  }

  function toggle(id: string) {
    if (targetIds.includes(id)) {
      setTargetIds(targetIds.filter((other) => other !== id))
      setExtraTargetId(undefined)
    } else if (doubleBite && firstId !== undefined) setTargetIds([firstId, id])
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
      {extraBiteAvailable && (
        <label className="mb-5 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-2 p-4">
          <input
            type="checkbox"
            checked={pickingExtraBite}
            onChange={(event) => {
              setExtraBiteEnabled(event.target.checked)
              setExtraTargetId(undefined)
            }}
            className="mt-0.5 size-6 shrink-0 accent-primary"
          />
          <span>
            <span className="block font-semibold">{night.use_extra_bite}</span>
            <span className="mt-1 block text-sm text-text-2">{night.use_extra_bite_hint}</span>
          </span>
        </label>
      )}
      {turn.kind === 'arson' && (
        <label className="mb-5 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-2 p-4">
          <input
            type="checkbox"
            checked={burning}
            disabled={dousedNames === ''}
            onChange={(event) => {
              setBurning(event.target.checked)
              setTargetIds([])
            }}
            className="mt-0.5 size-6 shrink-0 accent-primary"
          />
          <span className="min-w-0 wrap-anywhere">
            <span className="block font-semibold">{night.use_burn}</span>
            <span className="mt-1 block text-sm text-text-2">
              {dousedNames === '' ? night.burn_empty : format(night.use_burn_hint, { names: dousedNames })}
            </span>
          </span>
        </label>
      )}
      <h2 className="mb-3 text-base font-bold">{heading}</h2>
      <fieldset disabled={burning} className="min-w-0 disabled:opacity-50">
        <PlayerPicker
          selectedIds={targetIds}
          relatedIds={askedIds}
          getProblem={({ id }) => targetProblem(id) ?? (id === extraBite ? invalid.extra_bite_target : undefined)}
          getNote={(player) => {
            if (doubleBite && converting && player.id === firstId) return night.convert_first_note
            return askedIds.includes(player.id) ? night.neighbor : undefined
          }}
          onSelect={toggle}
        />
      </fieldset>
      {pickingExtraBite && (
        <>
          <h2 className="mb-3 mt-5 text-base font-bold">{night.pick_extra_bite}</h2>
          {!canPickExtraBite && <p className="mb-3 text-sm text-text-2">{format(night.extra_bite_requires_targets, { count: targetCount })}</p>}
          <fieldset disabled={!canPickExtraBite} className="min-w-0 disabled:opacity-50">
            <PlayerPicker
              selectedIds={extraBite === undefined ? [] : [extraBite]}
              getProblem={({ id }) => targetProblem(id) ?? (targetIds.includes(id) ? invalid.pack_target : undefined)}
              onSelect={(id) => setExtraTargetId((selected) => selected === id ? undefined : id)}
            />
          </fieldset>
        </>
      )}
      <StickyActions>
        {!turn.required && <Button tone="secondary" onClick={onSkip}>{night.skip}</Button>}
        <Button
          className={turn.required ? 'col-span-2' : ''}
          disabled={!complete}
          onClick={() => {
            if (complete) onConfirm(burning ? [] : targetIds, {
              turn: turn.id,
              burn: burning || undefined,
              convert: converting || undefined,
              ...(extraBite === undefined ? {} : { extraBite }),
            })
          }}
        >
          {common.confirm}
        </Button>
      </StickyActions>
    </>
  )
}
