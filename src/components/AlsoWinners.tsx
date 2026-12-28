import { format } from '../content/format.ts'
import { uiText } from '../content/ui.ts'
import type { GameState } from '../core/types.ts'
import { listAlsoWinners } from '../core/win.ts'

export function AlsoWinners({ state }: { state: GameState }) {
  const names = listAlsoWinners(state).map((player) => player.name).join(', ')
  return names !== '' && (
    <p className="mx-auto mt-4 max-w-3xl wrap-anywhere text-center text-lg font-semibold">
      {format(uiText.end.also_wins, { names })}
    </p>
  )
}
