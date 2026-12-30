import { AnimatePresence } from 'motion/react'
import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { LogLines } from '../../components/LogLines.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { buildLog } from '../../core/log.ts'
import { getPlayer } from '../../core/players.ts'
import { getStandIn } from '../../core/standIn.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { StickyActions } from './StickyActions.tsx'

export function NightSummary() {
  const { night } = uiText
  const { game, state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const [confirming, setConfirming] = useState(false)
  const section = buildLog(game).at(-1)
  const lines = section?.phase === 'night' && section.round === state.round ? section.lines : []
  const standIn = getStandIn(state)

  return (
    <section>
      <h1 className="font-display text-3xl font-extrabold">{format(night.summary, { round: state.round })}</h1>
      <p className="mt-1 mb-5 text-base text-text-2">{night.summary_hint}</p>
      {standIn && (
        <p className="mb-4 rounded-xl border border-line-strong bg-surface-2 px-4 py-3 font-semibold wrap-anywhere">
          {format(night.stand_in_summary, {
            actor: getPlayer(state, standIn.actorId).name,
            target: getPlayer(state, standIn.targetId).name,
          })}
        </p>
      )}
      <LogLines lines={lines} />
      <StickyActions>
        <Button className="col-span-2" onClick={() => setConfirming(true)}>{night.resolve}</Button>
      </StickyActions>
      <AnimatePresence>
        {confirming && (
          <ConfirmDialog
            title={format(night.resolve_title, { round: state.round })}
            message={night.resolve_message}
            confirmLabel={night.resolve}
            onCancel={() => setConfirming(false)}
            onConfirm={() => dispatch({ type: 'resolve_night' })}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
