import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { getTurnName } from '../../content/logText.ts'
import { getNarration } from '../../content/narration.ts'
import { uiText } from '../../content/ui.ts'
import { getActors, getRoleToAssign, isFakeTurn, isPackSick } from '../../core/night.ts'
import { isInPlay, listHolders } from '../../core/players.ts'
import type { NightState, NightTurn } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { AssignPanel } from './AssignPanel.tsx'
import { Narration } from './Narration.tsx'
import { StickyActions } from './StickyActions.tsx'
import { TargetPanel } from './TargetPanel.tsx'
import { TurnDonePanel } from './TurnDonePanel.tsx'
import { WitchPanel } from './WitchPanel.tsx'

export function NightTurnView({ night, turn }: { night: NightState; turn: NightTurn }) {
  const { state } = useGame()
  const roleToAssign = getRoleToAssign(state, turn)
  const holders = listHolders(state, turn.roles).filter(isInPlay)
  const fake = isFakeTurn(state, turn)
  const { wake } = getNarration(turn)
  const noChoice = fake || turn.kind === 'assign' || turn.kind === 'meet' || isPackSick(state, turn)
  const showWake = wake && (night.stage !== 'done' || noChoice)

  return (
    <section>
      <header className="mb-5">
        <p className="text-sm text-text-2">
          {format(uiText.night.turn_count, { turn: night.turnIndex + 1, total: night.turns.length })}
        </p>
        <h1 className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-3xl font-extrabold">
          {getTurnName(turn.id)}
          {fake && (
            <span className="rounded-lg border border-warning px-2 py-0.5 font-sans text-sm font-semibold text-warning">
              {uiText.night.fake}
            </span>
          )}
        </h1>
        {!fake && holders.length > 0 && (
          <p className="mt-1 text-base text-text-2">{holders.map((player) => player.name).join(', ')}</p>
        )}
      </header>
      {showWake && <div className="mb-6"><Narration text={wake} /></div>}
      {night.stage === 'assign' && roleToAssign && <AssignPanel key={roleToAssign} roleId={roleToAssign} />}
      {night.stage === 'act' && <ActionPanel turn={turn} />}
      {night.stage === 'done' && <TurnDonePanel turn={turn} />}
    </section>
  )
}

function ActionPanel({ turn }: { turn: NightTurn }) {
  const { night } = uiText
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const actorIds = getActors(state, turn).map((player) => player.id)

  if (turn.kind === 'witch') return <WitchPanel turn={turn} />
  if (turn.kind === 'draw') {
    return (
      <>
        <p className="text-lg text-text-2">{turn.id === 'red_hood' ? night.draw_red_hood : night.draw_gambler}</p>
        <StickyActions>
          <Button className="col-span-2" onClick={() => dispatch({ type: 'night_action', actorIds, data: { turn: turn.id } })}>
            {night.draw_confirm}
          </Button>
        </StickyActions>
      </>
    )
  }
  return (
    <TargetPanel
      turn={turn}
      onConfirm={(targetIds, convert) => dispatch({ type: 'night_action', actorIds, targetIds, data: { turn: turn.id, convert } })}
      onSkip={() => dispatch({ type: 'skip_action', actorIds, data: { turn: turn.id } })}
    />
  )
}
