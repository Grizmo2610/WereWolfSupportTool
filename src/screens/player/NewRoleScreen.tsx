import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { getPlayer } from '../../core/players.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { HandoverMessage } from './HandoverMessage.tsx'
import { HostReturnButton } from './HostReturnButton.tsx'
import { LockedCards } from './LockedCards.tsx'

export function NewRoleScreen({ playerId }: { playerId: string }) {
  const { handover } = uiText
  const { state } = useGame()
  const { dispatch, handOver } = useGameStore.getState()
  const [ready, setReady] = useState(false)
  const { name } = getPlayer(state, playerId)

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
  return <LockedCards playerId={playerId} leave={<HostReturnButton />} onDone={finish} />
}
