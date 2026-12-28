import { Button } from '../../components/Button.tsx'
import { GameResult } from '../../components/GameResult.tsx'
import { uiText } from '../../content/ui.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'

export function EndView() {
  const { game, state } = useGame()
  const leave = useGameStore((store) => store.leave)

  return (
    <>
      <GameResult game={game} state={state} />
      <Button className="mt-8 w-full sm:w-auto" onClick={leave}>{uiText.host.home}</Button>
    </>
  )
}
