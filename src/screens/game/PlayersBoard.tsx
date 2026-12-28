import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { listPlayers } from '../../core/players.ts'
import type { PlayerState } from '../../core/types.ts'
import { useGame } from '../../store/useGame.ts'

export function PlayersBoard() {
  const { state } = useGame()

  return (
    <ol className="divide-y divide-line">
      {listPlayers(state).map((player, index) => (
        <li key={player.id} className="flex items-baseline gap-3 py-2.5">
          <span className="w-6 shrink-0 text-right text-sm text-text-2">{index + 1}</span>
          <span className="min-w-0 flex-1">
            <span className={`block font-semibold break-words ${player.life === 'dead' ? 'text-text-2 line-through' : ''}`}>
              {player.name}
            </span>
            <LifeNote player={player} />
          </span>
          <span className="shrink-0 text-right text-sm text-text-2">
            {player.roleId ? getRoleText(player.roleId).name : uiText.host.unknown_role}
          </span>
        </li>
      ))}
    </ol>
  )
}

function LifeNote({ player }: { player: PlayerState }) {
  if (player.life === 'alive') return null
  return <span className="block text-xs text-danger">{player.life === 'dead' ? uiText.host.dead : uiText.host.pending}</span>
}
