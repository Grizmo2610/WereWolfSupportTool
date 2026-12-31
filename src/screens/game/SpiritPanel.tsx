import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { canRevealSpirit, findSpiritCaller, isSpiritQuestionOpen, isSpiritRevealed } from '../../core/day.ts'
import { listHolders } from '../../core/players.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { PlayerPicker } from './PlayerPicker.tsx'
import { StickyActions } from './StickyActions.tsx'

// shown for a dead caller too, so the button going away does not give the role away
export function SpiritButton({ onOpen }: { onOpen: () => void }) {
  const { state } = useGame()
  const caller = findSpiritCaller(state)
  const revealed = caller !== undefined && isSpiritRevealed(caller)
  // a caller who revealed and then died leaves nothing to hide
  const gone = caller === undefined && listHolders(state, ['spirit_caller']).some(isSpiritRevealed)
  if (gone || (revealed && !isSpiritQuestionOpen(state))) return null
  return (
    <Button tone="secondary" className="mb-6" onClick={onOpen}>
      {revealed ? uiText.spirit.open_ask : uiText.spirit.open_reveal}
    </Button>
  )
}

export function SpiritPanel({ onClose }: { onClose: () => void }) {
  const { spirit, common } = uiText
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const [targetId, setTargetId] = useState<string | null>(null)
  const caller = findSpiritCaller(state)
  const asking = isSpiritQuestionOpen(state)

  if (!caller || (!asking && !canRevealSpirit(state))) {
    return (
      <section>
        <p className="text-base">{spirit.unavailable}</p>
        <Button tone="secondary" className="mt-4" onClick={onClose}>{common.back}</Button>
      </section>
    )
  }

  function answer(value: boolean) {
    if (targetId === null) return
    onClose()
    dispatch({ type: 'spirit_ask', targetIds: [targetId], data: { answer: value } })
  }

  return (
    <section className="wrap-anywhere">
      <h1 className="font-display text-3xl font-extrabold">{getRoleText('spirit_caller').name}</h1>
      <p className="mt-1 text-lg font-bold">{caller.name}</p>
      <p className="mt-1 mb-4 text-base text-text-2">{asking ? spirit.ask_hint : spirit.reveal_hint}</p>
      {asking && (
        <PlayerPicker
          selectedIds={targetId === null ? [] : [targetId]}
          getProblem={(player) => (player.life === 'dead' ? undefined : spirit.alive)}
          onSelect={setTargetId}
        />
      )}
      {asking && targetId !== null && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button onClick={() => answer(true)}>{spirit.yes}</Button>
          <Button onClick={() => answer(false)}>{spirit.no}</Button>
        </div>
      )}
      <StickyActions>
        <Button tone="secondary" className={asking ? 'col-span-2' : ''} onClick={onClose}>{common.cancel}</Button>
        {!asking && (
          <Button onClick={() => {
            onClose()
            dispatch({ type: 'spirit_reveal', actorIds: [caller.id] })
          }}>
            {spirit.reveal}
          </Button>
        )}
      </StickyActions>
    </section>
  )
}
