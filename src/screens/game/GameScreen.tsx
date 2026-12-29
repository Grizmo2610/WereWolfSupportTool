import { useEffect } from 'react'

import { Button } from '../../components/Button.tsx'
import { Page } from '../../components/Page.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { startDeal } from '../../core/handover.ts'
import { getCurrentTurn, isResultShown } from '../../core/night.ts'
import type { GameState } from '../../core/types.ts'
import { useBackButton } from '../../platform/backButton.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { PlayerScreen } from '../player/PlayerScreen.tsx'
import { DayView } from './DayView.tsx'
import { EndView } from './EndView.tsx'
import { HostBar } from './HostBar.tsx'
import { NightSummary } from './NightSummary.tsx'
import { NightTurnView } from './NightTurnView.tsx'
import { PhaseBackdrop } from './PhaseBackdrop.tsx'
import { PlayersPanel } from './PlayersPanel.tsx'
import { BonusTurnView, RoleNoticeView } from './RoleNoticeView.tsx'
import { StickyActions } from './StickyActions.tsx'
import { WinnerPanel } from './WinnerPanel.tsx'

export function GameScreen() {
  const { game, state } = useGame()
  const eventCount = game.events.length
  const stepEvent = game.events.findLast((event) => event.type !== 'reorder_seats')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [eventCount])

  useBackButton(() => useGameStore.getState().leave(), { enabled: !game.handover })

  if (game.handover) return <PlayerScreen handover={game.handover} />
  if (state.status !== 'active') return <Page><EndView /></Page>
  const resultShown = isResultShown(state)
  const isRoleHandover = state.phase === 'night' && (state.notices.length > 0 || state.bonus !== null)
  // wisps follow public information only, so they do not give away a private role change
  const showWisps = state.phase === 'night' && !resultShown

  return (
    <Page backdrop={<PhaseBackdrop key={game.id} phase={state.phase} showWisps={showWisps} />}>
      <HostBar />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          {!resultShown && !isRoleHandover && <PlayersPanel />}
        </aside>
        <div key={stepEvent?.seq} className="soft-in"><CurrentStep state={state} /></div>
      </div>
    </Page>
  )
}

function CurrentStep({ state }: { state: GameState }) {
  const turn = getCurrentTurn(state)
  const [notice] = state.notices
  if (state.phase === 'night') {
    if (state.bonus && !state.winner) return <BonusTurnView bonus={state.bonus} />
    if (notice) return <RoleNoticeView notice={notice} />
    if (state.winner) return <WinnerPanel winner={state.winner} />
  }
  if (state.night && turn) return <NightTurnView night={state.night} turn={turn} />
  if (state.night) return <NightSummary />
  if (state.day) return <DayView day={state.day} />
  return <ReadyView />
}

function ReadyView() {
  const { host } = uiText
  const { game, state } = useGame()
  const { dispatch, handOver } = useGameStore.getState()
  const mustDeal = game.mode === 'no-card' && !game.dealt

  return (
    <section>
      <h1 className="font-display text-3xl font-extrabold">{mustDeal ? host.deal : host.ready}</h1>
      <p className="mt-2 text-lg text-text-2">{mustDeal ? host.deal_hint : game.mode === 'no-card' ? host.dealt_hint : host.ready_hint}</p>
      <StickyActions>
        {mustDeal ? (
          <Button className="col-span-2" onClick={() => void handOver({ handover: startDeal(state.seatOrder) })}>{host.start_deal}</Button>
        ) : (
          <Button className="col-span-2" onClick={() => dispatch({ type: 'start_night' })}>
            {format(host.start_night, { round: 1 })}
          </Button>
        )}
      </StickyActions>
    </section>
  )
}
