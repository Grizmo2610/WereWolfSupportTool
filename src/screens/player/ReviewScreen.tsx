import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { PlayerCards } from '../../components/PlayerCards.tsx'
import { PlayerGrid } from '../../components/PlayerGrid.tsx'
import { PlayerTile } from '../../components/PlayerTile.tsx'
import { uiText } from '../../content/ui.ts'
import { getPlayer, listPlayers } from '../../core/players.ts'
import { matchesPasscode } from '../../storage/passcode.ts'
import { useGame } from '../../store/useGame.ts'
import { HostReturnButton } from './HostReturnButton.tsx'
import { PassForm } from './PassForm.tsx'

export function ReviewScreen() {
  const { handover } = uiText
  const { state } = useGame()
  const [playerId, setPlayerId] = useState<string | null>(null)

  // unmounting drops a pass check that is still running, so it cannot unlock the next player's card
  if (playerId !== null) return <PlayerReview playerId={playerId} onClose={() => setPlayerId(null)} />
  return (
    <section className="flex flex-1 flex-col">
      <h1 className="font-display text-3xl font-extrabold">{handover.review}</h1>
      <p className="mt-1 mb-5 text-text-2">{handover.review_hint}</p>
      <PlayerGrid>
        {listPlayers(state).map((player, index) => (
          <PlayerTile key={player.id} seat={index + 1} name={player.name} onSelect={() => setPlayerId(player.id)} />
        ))}
      </PlayerGrid>
      <HostReturnButton />
    </section>
  )
}

function PlayerReview({ playerId, onClose }: { playerId: string; onClose: () => void }) {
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
        secondary={<Button tone="secondary" onClick={onClose}>{common.back}</Button>}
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
  return <PlayerCards roleIds={inCouple ? [roleId, 'couple'] : [roleId]} options={game.options} doneLabel={handover.done} onDone={onClose} />
}
