import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { findGhost, findSpiritCaller, isInGame } from '../../core/day.ts'
import { getPlayer, isInPlay } from '../../core/players.ts'
import type { DayState, Death, GameState, ShotResult } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { BountyShotPanel } from './BountyShotPanel.tsx'
import { DiscussionTimer } from './DiscussionTimer.tsx'
import { GhostPanel } from './GhostPanel.tsx'
import { Narration } from './Narration.tsx'
import { SpiritButton, SpiritPanel } from './SpiritPanel.tsx'
import { StickyActions } from './StickyActions.tsx'
import { VotePanel } from './VotePanel.tsx'
import { WinnerPanel } from './WinnerPanel.tsx'

export function DayView({ day }: { day: DayState }) {
  const { host, day: text } = uiText
  const { game, state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const [shotPanelOpen, setShotPanelOpen] = useState(false)
  const canVoteAgain = day.lynchesLeft > 0
  const canOpenShotPanel = !state.winner && !day.lastShot && (state.setup.roleCounts.bounty_hunter ?? 0) > 0
  const [spiritPanelOpen, setSpiritPanelOpen] = useState(false)
  if (canOpenShotPanel && shotPanelOpen) return <BountyShotPanel onClose={() => setShotPanelOpen(false)} />
  if (spiritPanelOpen) return <SpiritPanel onClose={() => setSpiritPanelOpen(false)} />

  const announceShot = game.events.findLast(
    ({ type }) => !['reorder_seats', 'ghost_clue', 'spirit_reveal', 'spirit_ask'].includes(type),
  )?.type === 'bounty_shot'
  const lastType = game.events.findLast(({ type }) => type !== 'reorder_seats')?.type
  const readAloud = getDayLines(state, day, announceShot)
  const caller = findSpiritCaller(state)
  if (lastType === 'spirit_reveal' && caller) readAloud.push(format(uiText.spirit.reveal_public, { name: caller.name }))
  if (lastType === 'spirit_ask' && day.asked) {
    const { targetId, answer } = day.asked
    const { answer_public, yes, no } = uiText.spirit
    readAloud.push(format(answer_public, { name: getPlayer(state, targetId).name, answer: answer ? yes : no }))
  }

  return (
    <section>
      <h1 className="mb-5 font-display text-3xl font-extrabold">{format(host.day, { round: state.round })}</h1>
      {canOpenShotPanel && (
        <Button tone="secondary" className="mb-6" onClick={() => setShotPanelOpen(true)}>{text.open_shot}</Button>
      )}
      {!state.winner && isInGame(state, 'spirit_caller') && (
        <SpiritButton onOpen={() => setSpiritPanelOpen(true)} />
      )}
      {!state.winner && day.step !== 'result' && <DayEffects day={day} />}
      {!state.winner && <GhostPanel />}
      {readAloud.length > 0 && <ReadAloud lines={readAloud} />}
      {day.lastShot && (
        <aside className="my-6 rounded-xl border border-warning/50 bg-warning/10 px-4 py-3">
          <h2 className="font-bold text-warning">{text.shot_host_only}</h2>
          {!announceShot && (
            <p className="mt-1">{format(text.shot_done, {
              shooter: getPlayer(state, day.lastShot.shooterId).name,
              target: getPlayer(state, day.lastShot.targetId).name,
            })}</p>
          )}
          <p className="mt-1">{day.lastShot.hit ? text.shot_hit : text.shot_miss}</p>
        </aside>
      )}
      {(day.lastShot || day.step === 'result') && <WaitingDeaths />}
      {day.step === 'announce' && !state.winner && (
        <StickyActions>
          <Button className="col-span-2" onClick={() => dispatch({ type: 'start_discussion' })}>{text.start_discussion}</Button>
        </StickyActions>
      )}
      {day.step === 'discuss' && !state.winner && (
        <>
          <h2 className="mb-4 text-xl font-bold">{text.discussion}</h2>
          <DiscussionTimer id={`${game.id}-${state.round}`} seconds={state.setup.discussionSeconds} />
          <StickyActions>
            <Button className="col-span-2" onClick={() => dispatch({ type: 'start_vote' })}>{text.start_vote}</Button>
          </StickyActions>
        </>
      )}
      {day.step === 'vote' && !state.winner && <VotePanel />}
      {day.step === 'result' && !state.winner && (
        <StickyActions>
          <Button className="col-span-2" onClick={() => dispatch({ type: canVoteAgain ? 'start_vote' : 'start_night' })}>
            {canVoteAgain ? text.second_vote : text.to_night}
          </Button>
        </StickyActions>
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
  const { waiting, waiting_hint: hint, shot_host_only } = uiText.day
  const { state } = useGame()
  if (state.pendingDeaths.length === 0) return null
  const names = state.pendingDeaths.map(({ playerId }) => getPlayer(state, playerId).name).join(', ')
  return (
    <aside className="my-6 rounded-xl border border-line-strong bg-surface-2 px-4 py-3 wrap-anywhere">
      {state.winner && state.day?.lastShot && <h2 className="mb-1 text-sm font-semibold text-text-2">{shot_host_only}</h2>}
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

function getDayLines(state: GameState, day: DayState, announceShot: boolean): string[] {
  const lines: string[] = []
  if (day.step === 'announce') {
    const ghost = state.round === 1 ? findGhost(state) : undefined
    lines.push(uiText.day.wake)
    if (ghost) lines.push(format(uiText.ghost.public, { name: ghost.name }))
    lines.push(...getDeathLines(state, day.announced))
  }
  if (day.step === 'result') lines.push(getLynchLine(state, day))
  if (announceShot && day.lastShot) lines.push(getShotLine(state, day.lastShot))
  return lines
}

function getShotLine(state: GameState, shot: ShotResult): string {
  const { shot_public, shot_public_with_role } = uiText.day
  const shooter = getPlayer(state, shot.shooterId).name
  const { name: target, roleId } = getPlayer(state, shot.targetId)
  // The shot victim keeps their role for the rest of this day.
  if (state.setup.options.reveal_role_on_death && roleId !== null) {
    return format(shot_public_with_role, { shooter, target, role: getRoleText(roleId).name })
  }
  return format(shot_public, { shooter, target })
}

function getDeathLines(state: GameState, deaths: Death[]): string[] {
  const { nobody_died, died, died_with_role } = uiText.day
  if (deaths.length === 0) return [nobody_died]
  return deaths.map((death) => describeDeath(state, death, died, died_with_role))
}

function getLynchLine(state: GameState, { lastLynch }: DayState): string {
  const { nobody_hanged, hanged, hanged_with_role, spared, pardoned, tie_nobody, tie_hanged, tie_hanged_with_role } = uiText.day
  if (!lastLynch || lastLynch.playerId === null) return lastLynch?.tie ? tie_nobody : nobody_hanged
  const { playerId } = lastLynch
  if (lastLynch.spared) return format(spared, { name: getPlayer(state, playerId).name })
  if (lastLynch.pardonedBy !== undefined) {
    return format(pardoned, { mayor: getPlayer(state, lastLynch.pardonedBy).name, name: getPlayer(state, playerId).name })
  }
  const death: Death = { playerId, roleId: getPlayer(state, playerId).roleId, cause: 'lynch' }
  return lastLynch.tie
    ? describeDeath(state, death, tie_hanged, tie_hanged_with_role)
    : describeDeath(state, death, hanged, hanged_with_role)
}

function describeDeath(state: GameState, death: Death, plain: string, withRole: string): string {
  const { name } = getPlayer(state, death.playerId)
  const { roleId } = death
  const showRole = state.setup.options.reveal_role_on_death && roleId !== null
  return showRole ? format(withRole, { name, role: getRoleText(roleId).name }) : format(plain, { name })
}
