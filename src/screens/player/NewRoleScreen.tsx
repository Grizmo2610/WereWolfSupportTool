import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { PlayerCards } from '../../components/PlayerCards.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { getPlayer } from '../../core/players.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { HandoverMessage } from './HandoverMessage.tsx'

export function NewRoleScreen({ playerId }: { playerId: string }) {
  const { handover } = uiText
  const { game, state } = useGame()
  const { dispatch, handOver } = useGameStore.getState()
  const [ready, setReady] = useState(false)
  const { name, roleId } = getPlayer(state, playerId)

  function finish() {
    dispatch({ type: 'notice_done', targetIds: [playerId] })
    void handOver({ handover: { screen: 'return' } })
  }

  if (!ready) {
    return (
      <HandoverMessage label={handover.give_to} name={name}>
        <Button className="w-full" onClick={() => setReady(true)}>{format(handover.i_am, { name })}</Button>
      </HandoverMessage>
    )
  }
  return roleId && <PlayerCards roleIds={[roleId]} options={game.options} doneLabel={handover.done} onDone={finish} />
}
