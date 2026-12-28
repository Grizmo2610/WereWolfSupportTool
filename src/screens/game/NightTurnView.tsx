import { format } from '../../content/format.ts'
import { getTurnName } from '../../content/logText.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { getRoleToAssign, isFakeTurn } from '../../core/night.ts'
import { isInPlay, listHolders } from '../../core/players.ts'
import type { NightState, NightTurn } from '../../core/types.ts'
import { useGame } from '../../store/useGame.ts'
import { AssignPanel } from './AssignPanel.tsx'
import { Narration } from './Narration.tsx'
import { TargetPanel } from './TargetPanel.tsx'
import { TurnDonePanel } from './TurnDonePanel.tsx'
import { WitchPanel } from './WitchPanel.tsx'

export function NightTurnView({ night, turn }: { night: NightState; turn: NightTurn }) {
  const { state } = useGame()
  const roleToAssign = getRoleToAssign(state, turn)
  const holders = listHolders(state, turn.roles).filter(isInPlay)
  const fake = isFakeTurn(state, turn)
  const wake = turn.roles[0] && getRoleText(turn.roles[0]).wake
  const showWake = wake && (night.stage !== 'done' || fake)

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
      {night.stage === 'act' && (turn.id === 'witch' ? <WitchPanel turn={turn} /> : <TargetPanel turn={turn} />)}
      {night.stage === 'done' && <TurnDonePanel turn={turn} />}
    </section>
  )
}
