import { Button } from '../../components/Button.tsx'
import { LogView } from '../../components/LogView.tsx'
import { uiText } from '../../content/ui.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { PlayersBoard } from './PlayersBoard.tsx'

export function EndView() {
  const { end, host } = uiText
  const { game, state } = useGame()
  const leave = useGameStore((store) => store.leave)
  const title = state.status === 'finished' && state.winner ? end[state.winner] : end.cancelled

  return (
    <section>
      <h1 className="mb-6 font-display text-4xl font-extrabold">{title}</h1>
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-2 text-xl font-bold">{end.all_roles}</h2>
          <PlayersBoard />
        </div>
        <div>
          <h2 className="mb-3 text-xl font-bold">{host.log}</h2>
          <LogView game={game} />
        </div>
      </div>
      <Button className="mt-8 w-full sm:w-auto" onClick={leave}>{host.home}</Button>
    </section>
  )
}
