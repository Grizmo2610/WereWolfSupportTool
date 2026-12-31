import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { getTurnName } from '../../content/logText.ts'
import { getNarration } from '../../content/narration.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { getActors, getRoleToAssign, isFakeTurn, isPackSick, isResultShown } from '../../core/night.ts'
import { isInPlay, isSleepingFang, listHolders } from '../../core/players.ts'
import type { NightState, NightTurn, TurnId } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { AssignPanel } from './AssignPanel.tsx'
import { DirectionPanel } from './DirectionPanel.tsx'
import { Narration } from './Narration.tsx'
import { SidePanel } from './SidePanel.tsx'
import { StickyActions } from './StickyActions.tsx'
import { TargetPanel } from './TargetPanel.tsx'
import { TurnDonePanel } from './TurnDonePanel.tsx'
import { WitchPanel } from './WitchPanel.tsx'

const DRAW_HINTS: Partial<Record<TurnId, string>> = {
  red_hood: uiText.night.draw_red_hood,
  aura_seer: uiText.night.draw_aura,
}

export function NightTurnView({ night, turn }: { night: NightState; turn: NightTurn }) {
  const { state } = useGame()
  const roleToAssign = getRoleToAssign(state, turn)
  const holders = listHolders(state, turn.roles).filter(isInPlay)
  const fake = isFakeTurn(state, turn)
  const { wake } = getNarration(turn)
  const packSick = isPackSick(state, turn)
  const noChoice = fake || turn.kind === 'assign' || turn.kind === 'meet' || packSick
  const showWake = wake && !(turn.id === 'silver_wolf' && packSick) && (night.stage !== 'done' || noChoice)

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
        {!fake && !isResultShown(state) && holders.length > 0 && (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {holders.map((player) => {
              const { id, name, roleId } = player
              return (
                <li key={id} className="flex min-w-0 items-start gap-3 rounded-xl border border-line bg-surface-2 px-3 py-2">
                  <span className="shrink-0 rounded-md bg-elevated px-2 py-1 text-xs font-semibold text-text-2">
                    {format(uiText.common.seat, { seat: state.seatOrder.indexOf(id) + 1 })}
                  </span>
                  <div className="min-w-0 wrap-anywhere">
                    <p className="font-bold">{name}</p>
                    <p className="text-sm text-text-2">{roleId ? getRoleText(roleId).name : uiText.host.unknown_role}</p>
                    {turn.id === 'wolf_pack' && roleId === 'vegetarian_wolf' && (
                      <p className="text-sm text-text-2">{uiText.night.wakes_without_bite}</p>
                    )}
                    {turn.id === 'wolf_pack' && isSleepingFang(state, player) && (
                      <p className="text-sm text-text-2">{uiText.night.fang_asleep}</p>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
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
  if (turn.kind === 'side') return <SidePanel turn={turn} actorIds={actorIds} />
  if (turn.kind === 'direction') return <DirectionPanel turn={turn} actorIds={actorIds} />
  if (turn.kind === 'draw') {
    return (
      <>
        <p className="text-lg text-text-2">{DRAW_HINTS[turn.id] ?? night.draw_gambler}</p>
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
      onConfirm={(targetIds, data) => dispatch({ type: 'night_action', actorIds, targetIds, data })}
      onSkip={() => dispatch({ type: 'skip_action', actorIds, data: { turn: turn.id } })}
    />
  )
}
