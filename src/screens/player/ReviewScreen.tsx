import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { PlayerGrid } from '../../components/PlayerGrid.tsx'
import { PlayerTile } from '../../components/PlayerTile.tsx'
import { uiText } from '../../content/ui.ts'
import { listPlayers } from '../../core/players.ts'
import { useGame } from '../../store/useGame.ts'
import { HostReturnButton } from './HostReturnButton.tsx'
import { LockedCards } from './LockedCards.tsx'

export function ReviewScreen() {
  const { handover, common } = uiText
  const { state } = useGame()
  const [playerId, setPlayerId] = useState<string | null>(null)

  // unmounting drops a pass check that is still running, so it cannot unlock the next player's card
  if (playerId !== null) {
    const close = () => setPlayerId(null)
    return <LockedCards playerId={playerId} leave={<Button tone="secondary" onClick={close}>{common.back}</Button>} onDone={close} />
  }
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
