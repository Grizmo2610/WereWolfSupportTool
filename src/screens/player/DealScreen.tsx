import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { HoldButton } from '../../components/HoldButton.tsx'
import { PlayerCards } from '../../components/PlayerCards.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { dealToNext } from '../../core/handover.ts'
import { getPlayer } from '../../core/players.ts'
import { matchesPasscode } from '../../storage/passcode.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { HandoverMessage } from './HandoverMessage.tsx'
import { PassForm } from './PassForm.tsx'

export function DealScreen({ playerId }: { playerId: string }) {
  const { handover } = uiText
  const { game, state } = useGame()
  const { handOver, setPass } = useGameStore.getState()
  const [step, setStep] = useState<'handover' | 'set_pass' | 'enter_pass' | 'card'>('handover')
  const { name, roleId } = getPlayer(state, playerId)
  const setupPlayer = game.players.find((player) => player.id === playerId)

  function pass() {
    const next = dealToNext(state.seatOrder, playerId)
    void handOver({ handover: next, dealt: next.screen === 'return' })
  }

  // a pass set before a reload still protects the card
  function start() {
    if (setupPlayer?.passHash !== undefined) setStep('enter_pass')
    else setStep(game.playerPasswords === false ? 'card' : 'set_pass')
  }

  async function forgetPass() {
    await setPass(playerId, '')
    setStep('set_pass')
  }

  if (step === 'handover') {
    return (
      <HandoverMessage label={handover.give_to} name={name}>
        <Button className="w-full" onClick={start}>{format(handover.i_am, { name })}</Button>
      </HandoverMessage>
    )
  }
  if (step === 'enter_pass') {
    return (
      <PassForm
        key={step}
        name={name}
        label={handover.enter_pass}
        hint={handover.enter_pass_hint}
        submitLabel={uiText.common.next}
        required
        secondary={<HoldButton label={handover.host_reset_hold} onHold={() => void forgetPass()} />}
        onSubmit={async (value) => {
          if (!setupPlayer || !(await matchesPasscode(value, setupPlayer))) return handover.wrong_pass
          setStep('card')
          return undefined
        }}
      />
    )
  }
  if (step === 'set_pass') {
    return (
      <PassForm
        key={step}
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
  return roleId && (
    <PlayerCards roleIds={[roleId]} options={game.options} allowDetails={false} doneLabel={handover.pass_on} onDone={pass} />
  )
}
