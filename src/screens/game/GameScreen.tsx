import { useEffect, useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { Page } from '../../components/Page.tsx'
import { VillageScene } from '../../components/VillageScene.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { startDeal } from '../../core/handover.ts'
import { getCurrentTurn, isResultShown } from '../../core/night.ts'
import type { GameEvent } from '../../core/types.ts'
import { useBackButton } from '../../platform/backButton.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { SettingsButton } from '../menu/SettingsButton.tsx'
import { PlayerScreen } from '../player/PlayerScreen.tsx'
import { DayView } from './DayView.tsx'
import { EndView } from './EndView.tsx'
import { HostBar } from './HostBar.tsx'
import { NightSummary } from './NightSummary.tsx'
import { NightTurnView } from './NightTurnView.tsx'
import { PhaseBackdrop } from './PhaseBackdrop.tsx'
import { PlayersPanel } from './PlayersPanel.tsx'
import { RelicOfferView, RelicSleepView } from './RelicOfferView.tsx'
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
  if (state.status !== 'active') return (
    <Page backdrop={<VillageScene />}>
      <div className="mb-2 flex justify-end"><SettingsButton /></div>
      <EndView />
    </Page>
  )
  const resultShown = isResultShown(state)
  const isRoleHandover = state.phase === 'night' && (state.notices.length > 0 || state.bonus !== null)
  // wisps follow public information only, so they do not give away a private role change
  const showWisps = state.phase === 'night' && !resultShown

  return (
    <Page backdrop={<PhaseBackdrop key={game.id} phase={state.phase} showWisps={showWisps} />}>
      <HostBar />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          {!resultShown && !isRoleHandover && !state.relicOffer && <PlayersPanel />}
        </aside>
        <div key={stepEvent?.seq} className="soft-in"><CurrentStep stepEvent={stepEvent} /></div>
      </div>
    </Page>
  )
}

function CurrentStep({ stepEvent }: { stepEvent: GameEvent | undefined }) {
  const { game, state } = useGame()
  const [relicSleepDone, setRelicSleepDone] = useState(false)
  const turn = getCurrentTurn(state)
  const [notice] = state.notices
  if (state.phase === 'night') {
    const callEvent = game.events.findLast(({ type }) =>
      type !== 'reorder_seats' && type !== 'notice_done' && type !== 'bonus_action' && type !== 'bonus_skip')
    const afterRelicTake = callEvent?.type === 'relic_take' && callEvent.round === state.round
    if (state.bonus && !state.winner) return <BonusTurnView bonus={state.bonus} afterRelicTake={afterRelicTake} />
    if (notice) return <RoleNoticeView notice={notice} afterRelicTake={stepEvent?.type === 'relic_take'} />
    if (state.winner) return <WinnerPanel winner={state.winner} />
    if (state.relicOffer) return <RelicOfferView offer={state.relicOffer} closeEyes={stepEvent?.type === 'start_night'} />
    const relicCallFinished = stepEvent?.type === 'relic_skip' || (afterRelicTake && stepEvent?.type !== 'relic_take')
    if (state.night?.turnIndex === 0 && relicCallFinished && !relicSleepDone) {
      return <RelicSleepView onNext={() => setRelicSleepDone(true)} />
    }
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
