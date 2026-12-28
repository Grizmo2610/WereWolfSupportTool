import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { getSeerResultText } from '../../content/logText.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { getSeerResult, isFakeTurn } from '../../core/night.ts'
import { getPlayer } from '../../core/players.ts'
import type { NightTurn } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { Narration } from './Narration.tsx'
import { StickyActions } from './StickyActions.tsx'

export function TurnDonePanel({ turn }: { turn: NightTurn }) {
  const { night } = uiText
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const sleep = turn.roles[0] && getRoleText(turn.roles[0]).sleep

  return (
    <>
      <div className="space-y-6">
        {isFakeTurn(state, turn) ? <p className="text-base text-text-2">{night.fake_hint}</p> : <TurnOutcome turn={turn} />}
        {sleep && <Narration text={sleep} />}
      </div>
      <StickyActions>
        <Button className="col-span-2" onClick={() => dispatch({ type: 'next_turn' })}>{night.next_turn}</Button>
      </StickyActions>
    </>
  )
}

function TurnOutcome({ turn }: { turn: NightTurn }) {
  const { night } = uiText
  const { state } = useGame()
  const action = state.night?.actions[turn.id]
  const nameOf = (id: string) => getPlayer(state, id).name
  if (!action) return <p className="text-xl font-semibold">{night.skipped}</p>

  const [targetId] = action.targetIds
  if (turn.id === 'seer' && targetId !== undefined) {
    return (
      <div className="rounded-2xl border border-line-strong bg-surface-2 px-6 py-10 text-center">
        <p className="text-xl">{format(night.result, { name: nameOf(targetId) })}</p>
        <p className="mt-2 font-display text-5xl font-extrabold">{getSeerResultText(getSeerResult(state, targetId))}</p>
      </div>
    )
  }
  if (turn.id === 'witch') {
    return (
      <div className="space-y-1 text-xl font-semibold">
        {action.save !== undefined && <p>{night.save}: {nameOf(action.save)}</p>}
        {action.poison !== undefined && <p>{night.poison}: {nameOf(action.poison)}</p>}
      </div>
    )
  }
  return <p className="text-xl font-semibold">{format(night.chosen, { name: action.targetIds.map(nameOf).join(', ') })}</p>
}
