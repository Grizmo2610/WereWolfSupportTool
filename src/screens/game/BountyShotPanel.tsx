import { AnimatePresence } from 'motion/react'
import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { format } from '../../content/format.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { getBountyShooter } from '../../core/bounty.ts'
import { getPlayer, isInPlay } from '../../core/players.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { PlayerPicker } from './PlayerPicker.tsx'
import { StickyActions } from './StickyActions.tsx'

export function BountyShotPanel({ onClose }: { onClose: () => void }) {
  const { common, day, invalid } = uiText
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const [targetId, setTargetId] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const shooter = getBountyShooter(state)

  if (!shooter) {
    return (
      <section>
        <p className="text-sm font-semibold text-warning">{day.shot_host_only}</p>
        <p className="mt-1 text-base">{day.shot_unavailable}</p>
        <Button tone="secondary" className="mt-4" onClick={onClose}>{common.back}</Button>
      </section>
    )
  }

  function getDayNote(id: string) {
    const labels = [state.day?.muted.includes(id) && day.muted, state.day?.voteless.includes(id) && day.voteless]
    return labels.filter(Boolean).join(', ') || undefined
  }

  return (
    <section className="wrap-anywhere">
      <h1 className="font-display text-3xl font-extrabold">{getRoleText('bounty_hunter').name}</h1>
      <p className="mt-1 mb-4 text-base text-text-2">{day.shot_hint}</p>
      <PlayerPicker
        selectedIds={targetId === null ? [] : [targetId]}
        getProblem={(player) => {
          if (!isInPlay(player)) return invalid.dead
          if (player.id === shooter.id) return [invalid.self, getDayNote(player.id)].filter(Boolean).join(', ')
          return undefined
        }}
        getNote={(player) => getDayNote(player.id)}
        onSelect={setTargetId}
      />
      <StickyActions>
        <Button tone="secondary" onClick={onClose}>{common.cancel}</Button>
        <Button disabled={targetId === null} onClick={() => setConfirming(true)}>{common.confirm}</Button>
      </StickyActions>
      <AnimatePresence>
        {confirming && targetId !== null && (
          <ConfirmDialog
            title={day.shot_title}
            message={format(day.shot_message, { shooter: shooter.name, target: getPlayer(state, targetId).name })}
            confirmLabel={day.shoot}
            danger
            onCancel={() => setConfirming(false)}
            onConfirm={() => {
              setConfirming(false)
              dispatch({ type: 'bounty_shot', actorIds: [shooter.id], targetIds: [targetId] })
            }}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
