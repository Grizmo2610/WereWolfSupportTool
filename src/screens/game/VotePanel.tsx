import { AnimatePresence } from 'motion/react'
import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { OptionSwitch } from '../../components/OptionSwitch.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { canPardon, getLynchVictimId, isInGame, isVoteImmune } from '../../core/day.ts'
import { getPlayer, isInPlay } from '../../core/players.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { PlayerPicker } from './PlayerPicker.tsx'
import { StickyActions } from './StickyActions.tsx'

const NOBODY = 'nobody'
const TIE = 'tie'

export function VotePanel() {
  const { day, common, invalid } = uiText
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const [choice, setChoice] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [pardonChecked, setPardonChecked] = useState(false)
  const nobodyChosen = choice === NOBODY
  const tie = choice === TIE
  const targetIds = choice === null || nobodyChosen || tie ? [] : [choice]
  const victimId = getLynchVictimId(state, targetIds[0], tie)
  const victim = victimId === undefined ? undefined : getPlayer(state, victimId).name
  const pardonable = canPardon(state, victimId)
  const pardon = pardonable && pardonChecked
  const data = tie || pardon ? { tie: tie || undefined, pardon: pardon || undefined } : undefined

  function getMessage() {
    if (victim === undefined) return tie ? day.lynch_tie_nobody_message : day.lynch_nobody_message
    if (pardon) return format(day.pardon_message, { name: victim })
    return format(tie ? day.lynch_tie_message : day.lynch_message, { name: victim })
  }

  function select(next: string) {
    setChoice(next)
    setPardonChecked(false)
  }

  function choiceButton(value: string, label: string) {
    return (
      <button
        type="button"
        aria-pressed={choice === value}
        onClick={() => select(value)}
        className="control-surface min-h-16 rounded-xl border px-3 text-base font-semibold"
      >
        {choice === value && '\u2713 '}{label}
      </button>
    )
  }

  return (
    <>
      <h2 className="text-xl font-bold">{day.vote}</h2>
      <p className="mt-1 mb-4 text-base text-text-2">{day.vote_hint}</p>
      <PlayerPicker
        selectedIds={targetIds}
        getProblem={(player) => (!isInPlay(player) ? invalid.dead : isVoteImmune(state, player.id) ? invalid.prince_revealed : undefined)}
        getNote={(player) => {
          const labels = [state.day?.muted.includes(player.id) && day.muted, state.day?.voteless.includes(player.id) && day.voteless]
          return labels.filter(Boolean).join(', ') || undefined
        }}
        onSelect={select}
        extra={(
          <>
            {choiceButton(NOBODY, day.nobody)}
            {isInGame(state, 'scapegoat') && choiceButton(TIE, day.tie)}
          </>
        )}
      />
      {isInGame(state, 'scapegoat') && state.setup.options.scapegoat_min_voters !== undefined && (
        <p className="mt-3 text-sm text-text-2">{format(day.tie_hint, { count: state.setup.options.scapegoat_min_voters })}</p>
      )}
      {pardonable && (
        <div className="mt-4">
          <OptionSwitch label={day.pardon} checked={pardonChecked} onChange={() => setPardonChecked(!pardonChecked)} />
        </div>
      )}
      <StickyActions>
        <Button className="col-span-2" disabled={choice === null} onClick={() => setConfirming(true)}>{common.confirm}</Button>
      </StickyActions>
      <AnimatePresence>
        {confirming && (
          <ConfirmDialog
            title={day.lynch_title}
            message={getMessage()}
            onCancel={() => setConfirming(false)}
            onConfirm={() => dispatch({ type: 'lynch', targetIds, data })}
          />
        )}
      </AnimatePresence>
    </>
  )
}
