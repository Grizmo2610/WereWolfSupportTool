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
            <PlayerLabels player={player} />
          </span>
          <span className="shrink-0 text-right text-sm text-text-2">
            {player.roleId ? getRoleText(player.roleId).name : uiText.host.unknown_role}
          </span>
        </li>
      ))}
    </ol>
  )
}

function PlayerLabels({ player }: { player: PlayerState }) {
  const { host, day } = uiText
  const { state } = useGame()
  if (player.life === 'dead') return null
  const labels = [
    state.couples.some((couple) => couple.includes(player.id)) && host.in_couple,
    player.inCult && host.in_cult,
    player.blessed && host.blessed,
    state.day?.muted.includes(player.id) && day.muted,
    state.day?.voteless.includes(player.id) && day.voteless,
  ].filter(Boolean)
  return labels.length > 0 && <span className="block text-xs text-text-2">{labels.join(', ')}</span>
}

function LifeNote({ player }: { player: PlayerState }) {
  if (player.life === 'alive') return null
  return <span className="block text-xs text-danger">{player.life === 'dead' ? uiText.host.dead : uiText.host.pending}</span>
}
