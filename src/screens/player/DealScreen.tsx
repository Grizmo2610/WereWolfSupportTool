import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { PlayerCards } from '../../components/PlayerCards.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { dealToNext } from '../../core/handover.ts'
import { getPlayer } from '../../core/players.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { HandoverMessage } from './HandoverMessage.tsx'
import { PassForm } from './PassForm.tsx'

export function DealScreen({ playerId }: { playerId: string }) {
  const { handover } = uiText
  const { game, state } = useGame()
  const { amend, setPass } = useGameStore.getState()
  const [step, setStep] = useState<'handover' | 'pass' | 'card'>('handover')
  const { name, roleId } = getPlayer(state, playerId)

  function pass() {
    const next = dealToNext(state.seatOrder, playerId)
    amend({ handover: next, dealt: next.screen === 'return' })
  }

  if (step === 'handover') {
    return (
      <HandoverMessage label={handover.give_to} name={name}>
        <Button className="w-full" onClick={() => setStep('pass')}>{format(handover.i_am, { name })}</Button>
      </HandoverMessage>
    )
  }
  if (step === 'pass') {
    return (
      <PassForm
        name={name}
        label={handover.set_pass}
        hint={handover.set_pass_hint}
        submitLabel={uiText.common.next}
        onSubmit={async (value) => {
          await setPass(playerId, value)
          setStep('card')
          return undefined
        }}
      />
    )
  }
  return roleId && <PlayerCards roleIds={[roleId]} options={game.options} doneLabel={handover.pass_on} onDone={pass} />
}
