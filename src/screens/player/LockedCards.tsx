import { useState, type ReactNode } from 'react'

import { PlayerCards } from '../../components/PlayerCards.tsx'
import { uiText } from '../../content/ui.ts'
import { getPlayer } from '../../core/players.ts'
import { matchesPasscode } from '../../storage/passcode.ts'
import { useGame } from '../../store/useGame.ts'
import { PassForm } from './PassForm.tsx'

interface LockedCardsProps {
  playerId: string
  // the way out for a player who does not remember the pass
  leave: ReactNode
  onDone: () => void
}

export function LockedCards({ playerId, leave, onDone }: LockedCardsProps) {
  const { handover, common } = uiText
  const { game, state } = useGame()
  const setupPlayer = game.players.find((player) => player.id === playerId)
  const [unlocked, setUnlocked] = useState(setupPlayer?.passHash === undefined)
  const { name, roleId } = getPlayer(state, playerId)

  if (!unlocked) {
    return (
      <PassForm
        name={name}
        label={handover.enter_pass}
        hint={handover.enter_pass_hint}
        submitLabel={common.confirm}
        required
        secondary={leave}
        onSubmit={async (value) => {
          if (!setupPlayer || !(await matchesPasscode(value, setupPlayer))) return handover.wrong_pass
          setUnlocked(true)
          return undefined
        }}
      />
    )
  }
  if (roleId === null) return null
  const inCouple = state.couples.some((couple) => couple.includes(playerId))
  return <PlayerCards roleIds={inCouple ? [roleId, 'couple'] : [roleId]} options={game.options} doneLabel={handover.done} onDone={onDone} />
}
