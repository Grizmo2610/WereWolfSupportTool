import { useEffect } from 'react'

import { Button } from '../../components/Button.tsx'
import { Page } from '../../components/Page.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { getCurrentTurn } from '../../core/night.ts'
import type { GameState } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { DayView } from './DayView.tsx'
import { EndView } from './EndView.tsx'
import { HostBar } from './HostBar.tsx'
import { NightSummary } from './NightSummary.tsx'
import { NightTurnView } from './NightTurnView.tsx'
import { PlayersBoard } from './PlayersBoard.tsx'
import { StickyActions } from './StickyActions.tsx'

export function GameScreen() {
  const { game, state } = useGame()
  const eventCount = game.events.length

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [eventCount])

  if (state.status !== 'active') return <Page><EndView /></Page>

  return (
    <div className={state.phase === 'day' ? 'bg-day' : 'bg-night'}>
      <Page>
        <HostBar />
        <div className="grid gap-10 lg:grid-cols-[18rem_1fr]">
          <aside className="hidden lg:block">
            {!isResultShown(state) && (
              <>
                <h2 className="mb-2 text-lg font-bold">{uiText.host.players}</h2>
                <PlayersBoard />
              </>
            )}
          </aside>
          <CurrentStep key={eventCount} state={state} />
        </div>
      </Page>
    </div>
  )
}

// the host may turn a result towards one player, so nobody else's role can be on screen with it
function isResultShown(state: GameState): boolean {
  return state.night?.stage === 'done' && getCurrentTurn(state) !== undefined
}

function CurrentStep({ state }: { state: GameState }) {
  const turn = getCurrentTurn(state)
  if (state.night && turn) return <NightTurnView night={state.night} turn={turn} />
  if (state.night) return <NightSummary />
  if (state.day) return <DayView day={state.day} />
  return <ReadyView />
}

function ReadyView() {
  const { host } = uiText
  const dispatch = useGameStore((store) => store.dispatch)

  return (
    <section>
      <h1 className="font-display text-3xl font-extrabold">{host.ready}</h1>
      <p className="mt-2 text-lg text-text-2">{host.ready_hint}</p>
      <StickyActions>
        <Button className="col-span-2" onClick={() => dispatch({ type: 'start_night' })}>
          {format(host.start_night, { round: 1 })}
        </Button>
      </StickyActions>
    </section>
  )
}
