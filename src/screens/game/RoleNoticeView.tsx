import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { getTurnName } from '../../content/logText.ts'
import { getNarration } from '../../content/narration.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { hasEnoughTargets } from '../../core/night.ts'
import { getPlayer } from '../../core/players.ts'
import type { GameState, RoleNotice } from '../../core/types.ts'
import { usePrivateScreen } from '../../platform/usePrivateScreen.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { Narration } from './Narration.tsx'
import { StickyActions } from './StickyActions.tsx'
import { TargetPanel } from './TargetPanel.tsx'

export function CloseEyesGate({ round, showPrompt, onNext }: { round: number; showPrompt: boolean; onNext: () => void }) {
  return (
    <section>
      <h1 className="font-display text-3xl font-extrabold">{format(uiText.host.night, { round })}</h1>
      {showPrompt && <p className="mt-2 text-lg text-text-2">{uiText.notice.close_eyes}</p>}
      <StickyActions>
        <Button className="col-span-2" onClick={onNext}>{uiText.common.next}</Button>
      </StickyActions>
    </section>
  )
}

export function RoleNoticeView({ notice, afterRelicTake }: { notice: RoleNotice; afterRelicTake: boolean }) {
  const { notice: text } = uiText
  const { state } = useGame()
  const { dispatch, handOver } = useGameStore.getState()
  const { playerId, roleId } = notice
  const [revealed, setRevealed] = useState(afterRelicTake)
  usePrivateScreen(revealed, () => setRevealed(false))

  if (!revealed) {
    return <CloseEyesGate round={state.round} showPrompt={!afterRelicTake} onNext={() => setRevealed(true)} />
  }

  return (
    <section>
      <h1 className="font-display text-3xl font-extrabold">{text.title}</h1>
      <p className="mt-6 rounded-2xl border border-line-strong bg-surface-2 px-5 py-8 text-center font-display text-2xl font-extrabold text-balance">
        {format(text.changed, { name: getPlayer(state, playerId).name, role: getRoleText(roleId).name })}
      </p>
      <p className="mt-5 text-lg text-text-2">{afterRelicTake ? uiText.relic.handover_hint : text.hint}</p>
      <StickyActions>
        <Button tone="secondary" className="px-2!" onClick={() => dispatch({ type: 'notice_done', targetIds: [playerId] })}>{text.skip}</Button>
        <Button className="px-2!" onClick={() => void handOver({ handover: { screen: 'new_role', playerId } })}>{text.show}</Button>
      </StickyActions>
    </section>
  )
}

export function BonusTurnView({ bonus, afterRelicTake }: { bonus: NonNullable<GameState['bonus']>; afterRelicTake: boolean }) {
  const { notice: text } = uiText
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const { playerId, turn } = bonus
  const { wake } = getNarration(turn)
  const possible = hasEnoughTargets(state, turn)
  const skip = () => dispatch({ type: 'bonus_skip', actorIds: [playerId], data: { turn: turn.id } })

  return (
    <section>
      <h1 className="font-display text-3xl font-extrabold">{getTurnName(turn.id)}</h1>
      <p className="mt-2 mb-5 text-base text-text-2">
        {afterRelicTake ? uiText.relic.bonus_hint : format(text.bonus_hint, { name: getPlayer(state, playerId).name })}
      </p>
      {possible ? (
        <>
          {!afterRelicTake && wake && <div className="mb-6"><Narration text={wake} /></div>}
          <TargetPanel
            turn={turn}
            onConfirm={(targetIds) => dispatch({ type: 'bonus_action', actorIds: [playerId], targetIds, data: { turn: turn.id } })}
            onSkip={skip}
          />
        </>
      ) : (
        <>
          <p className="text-xl font-semibold text-warning">{text.bonus_impossible}</p>
          <StickyActions><Button className="col-span-2" onClick={skip}>{text.continue}</Button></StickyActions>
        </>
      )}
    </section>
  )
}
