import type { ReactNode } from 'react'

import { PlayerGrid } from '../../components/PlayerGrid.tsx'
import { PlayerTile } from '../../components/PlayerTile.tsx'
import { uiText } from '../../content/ui.ts'
import { isInPlay, listPlayers } from '../../core/players.ts'
import type { PlayerState } from '../../core/types.ts'
import { useGame } from '../../store/useGame.ts'

interface PlayerPickerProps {
  selectedIds: readonly string[]
  getProblem: (player: PlayerState) => string | undefined
  onSelect: (id: string) => void
  getNote?: (player: PlayerState) => string | undefined
  relatedIds?: readonly string[]
  extra?: ReactNode
}

export function PlayerPicker({ selectedIds, getProblem, onSelect, getNote, relatedIds = [], extra }: PlayerPickerProps) {
  const { state } = useGame()

  return (
    <PlayerGrid>
      {listPlayers(state).map((player, index) => {
        const problem = getProblem(player)
        const pendingNote = player.life === 'pending' ? uiText.host.pending : undefined
        const note = getNote?.(player)
        return (
          <PlayerTile
            key={player.id}
            seat={index + 1}
            name={player.name}
            note={problem ?? ([pendingNote, note].filter(Boolean).join(' · ') || undefined)}
            selected={selectedIds.includes(player.id)}
            related={relatedIds.includes(player.id)}
            disabled={problem !== undefined}
            dead={!isInPlay(player)}
            onSelect={() => onSelect(player.id)}
          />
        )
      })}
      {extra}
    </PlayerGrid>
  )
}
