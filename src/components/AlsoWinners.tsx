import { format } from '../content/format.ts'
import { uiText } from '../content/ui.ts'
import { listHolders } from '../core/players.ts'
import type { GameState } from '../core/types.ts'
import { listAlsoWinners } from '../core/win.ts'

export function AlsoWinners({ state }: { state: GameState }) {
  const names = listAlsoWinners(state).map((player) => player.name).join(', ')
  const silverWolfLost = state.winner === 'wolf' && listHolders(state, ['silver_wolf']).length > 0
  if (!names && !silverWolfLost) return null

  return (
    <div className="mx-auto mt-4 max-w-3xl wrap-anywhere text-center text-lg font-semibold">
      {names && <p>{format(uiText.end.also_wins, { names })}</p>}
      {silverWolfLost && <p>{uiText.end.silver_wolf_loses}</p>}
    </div>
  )
}
