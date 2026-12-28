import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { Drawer } from '../../components/Drawer.tsx'
import { PlayerGrid } from '../../components/PlayerGrid.tsx'
import { PlayerTile } from '../../components/PlayerTile.tsx'
import { uiText } from '../../content/ui.ts'
import { getPlayer, listPlayers } from '../../core/players.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { PassForm } from '../player/PassForm.tsx'

export function ResetPass({ onClose }: { onClose: () => void }) {
  const { handover, common } = uiText
  const { game, state } = useGame()
  const setPass = useGameStore((store) => store.setPass)
  const [playerId, setPlayerId] = useState<string | null>(null)
  const hasPass = (id: string) => game.players.some((player) => player.id === id && player.passHash !== undefined)

  return (
    <Drawer title={handover.reset_pass} onClose={onClose}>
      {playerId === null ? (
        <PlayerGrid>
          {listPlayers(state).map((player, index) => (
            <PlayerTile
              key={player.id}
              seat={index + 1}
              name={player.name}
              note={hasPass(player.id) ? handover.has_pass : handover.no_pass}
              onSelect={() => setPlayerId(player.id)}
            />
          ))}
        </PlayerGrid>
      ) : (
        <PassForm
          name={getPlayer(state, playerId).name}
          label={handover.new_pass}
          hint={handover.new_pass_hint}
          submitLabel={common.confirm}
          secondary={<Button tone="secondary" onClick={() => setPlayerId(null)}>{common.back}</Button>}
          onSubmit={async (value) => {
            await setPass(playerId, value)
            setPlayerId((current) => (current === playerId ? null : current))
            return undefined
          }}
        />
      )}
    </Drawer>
  )
}
