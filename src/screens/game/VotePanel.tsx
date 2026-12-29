import { AnimatePresence } from 'motion/react'
import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { getPlayer, isInPlay } from '../../core/players.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { PlayerPicker } from './PlayerPicker.tsx'
import { StickyActions } from './StickyActions.tsx'

const NOBODY = 'nobody'

export function VotePanel() {
  const { day, common, invalid } = uiText
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const [choice, setChoice] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const nobodyChosen = choice === NOBODY
  const targetIds = choice === null || nobodyChosen ? [] : [choice]
  const [targetId] = targetIds
  const message = targetId === undefined
    ? day.lynch_nobody_message
    : format(day.lynch_message, { name: getPlayer(state, targetId).name })

  return (
    <>
      <h2 className="text-xl font-bold">{day.vote}</h2>
      <p className="mt-1 mb-4 text-base text-text-2">{day.vote_hint}</p>
      <PlayerPicker
        selectedIds={targetIds}
        getProblem={(player) => (isInPlay(player) ? undefined : invalid.dead)}
        getNote={(player) => {
          const labels = [state.day?.muted.includes(player.id) && day.muted, state.day?.voteless.includes(player.id) && day.voteless]
          return labels.filter(Boolean).join(', ') || undefined
        }}
        onSelect={setChoice}
        extra={(
          <button
            type="button"
            aria-pressed={nobodyChosen}
            onClick={() => setChoice(NOBODY)}
            className={`min-h-16 rounded-xl border-2 bg-surface-2 px-3 text-base font-semibold ${nobodyChosen ? 'border-primary' : 'border-line'}`}
          >
            {nobodyChosen && '\u2713 '}{day.nobody}
          </button>
        )}
      />
      <StickyActions>
        <Button className="col-span-2" disabled={choice === null} onClick={() => setConfirming(true)}>{common.confirm}</Button>
      </StickyActions>
      <AnimatePresence>
        {confirming && (
          <ConfirmDialog
            title={day.lynch_title}
            message={message}
            onCancel={() => setConfirming(false)}
            onConfirm={() => dispatch({ type: 'lynch', targetIds })}
          />
        )}
      </AnimatePresence>
    </>
  )
}
