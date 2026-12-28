import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { getPlayer, isInPlay } from '../../core/players.ts'
import type { DayState, Death, GameState } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { DiscussionTimer } from './DiscussionTimer.tsx'
import { Narration } from './Narration.tsx'
import { StickyActions } from './StickyActions.tsx'
import { VotePanel } from './VotePanel.tsx'
import { WinnerPanel } from './WinnerPanel.tsx'

export function DayView({ day }: { day: DayState }) {
  const { host, day: text } = uiText
  const { game, state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const canVoteAgain = day.lynchesLeft > 0

  return (
    <section>
      <h1 className="mb-5 font-display text-3xl font-extrabold">{format(host.day, { round: state.round })}</h1>
      {!state.winner && day.step !== 'result' && <DayEffects day={day} />}
      {day.step === 'announce' && (
        <>
          <ReadAloud lines={[text.wake, ...getDeathLines(state, day.announced)]} />
          {!state.winner && (
            <StickyActions>
              <Button className="col-span-2" onClick={() => dispatch({ type: 'start_discussion' })}>{text.start_discussion}</Button>
            </StickyActions>
          )}
        </>
      )}
      {day.step === 'discuss' && (
        <>
          <h2 className="mb-4 text-xl font-bold">{text.discussion}</h2>
          <DiscussionTimer id={`${game.id}-${state.round}`} seconds={state.setup.discussionSeconds} />
          <StickyActions>
            <Button className="col-span-2" onClick={() => dispatch({ type: 'start_vote' })}>{text.start_vote}</Button>
          </StickyActions>
        </>
      )}
      {day.step === 'vote' && <VotePanel />}
      {day.step === 'result' && (
        <>
          <ReadAloud lines={[getLynchLine(state, day)]} />
          <WaitingDeaths />
          {!state.winner && (
            <StickyActions>
              <Button className="col-span-2" onClick={() => dispatch({ type: canVoteAgain ? 'start_vote' : 'start_night' })}>
                {canVoteAgain ? text.second_vote : text.to_night}
              </Button>
            </StickyActions>
          )}
        </>
      )}
      {state.winner && <WinnerPanel winner={state.winner} />}
    </section>
  )
}

function DayEffects({ day }: { day: DayState }) {
  const { day: text } = uiText
  const { state } = useGame()
  const listNames = (ids: string[]) => ids.map((id) => getPlayer(state, id)).filter(isInPlay).map(({ name }) => name).join(', ')
  const muted = listNames(day.muted)
  const voteless = listNames(day.voteless)
  const lines = [
    day.saboteurUsed && day.step === 'announce' && text.saboteur_used,
    muted && format(text.muted_line, { names: muted }),
    voteless && format(text.voteless_line, { names: voteless }),
    day.lynchesLeft > 1 && text.double_lynch,
  ].filter((line): line is string => typeof line === 'string' && line !== '')
  if (lines.length === 0) return null

  return (
    <aside className="mb-6 rounded-xl border border-warning/50 bg-warning/10 px-4 py-3">
      <h2 className="font-bold text-warning">{text.effects}</h2>
      <ul className="mt-1 space-y-1 text-base">{lines.map((line) => <li key={line}>{line}</li>)}</ul>
    </aside>
  )
}

function WaitingDeaths() {
  const { waiting, waiting_hint: hint } = uiText.day
  const { state } = useGame()
  if (state.pendingDeaths.length === 0) return null
  const names = state.pendingDeaths.map(({ playerId }) => getPlayer(state, playerId).name).join(', ')
  return (
    <aside className="mt-6 rounded-xl border border-line-strong bg-surface-2 px-4 py-3">
      <p className="text-base font-semibold">{format(waiting, { names })}</p>
      {!state.winner && <p className="mt-1 text-sm text-text-2">{hint}</p>}
    </aside>
  )
}

function ReadAloud({ lines }: { lines: string[] }) {
  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-text-2">{uiText.day.read_aloud}</h2>
      {lines.map((line) => <Narration key={line} text={line} />)}
    </div>
  )
}

function getDeathLines(state: GameState, deaths: Death[]): string[] {
  const { nobody_died, died, died_with_role } = uiText.day
  if (deaths.length === 0) return [nobody_died]
  return deaths.map((death) => describeDeath(state, death, died, died_with_role))
}

function getLynchLine(state: GameState, { lastLynch }: DayState): string {
  const { nobody_hanged, hanged, hanged_with_role, spared } = uiText.day
  if (!lastLynch || lastLynch.playerId === null) return nobody_hanged
  const { playerId } = lastLynch
  if (lastLynch.spared) return format(spared, { name: getPlayer(state, playerId).name })
  return describeDeath(state, { playerId, roleId: getPlayer(state, playerId).roleId, cause: 'lynch' }, hanged, hanged_with_role)
}

function describeDeath(state: GameState, death: Death, plain: string, withRole: string): string {
  const { name } = getPlayer(state, death.playerId)
  const { roleId } = death
  const showRole = state.setup.options.reveal_role_on_death && roleId !== null
  return showRole ? format(withRole, { name, role: getRoleText(roleId).name }) : format(plain, { name })
}
