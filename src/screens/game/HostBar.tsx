import { AnimatePresence } from 'motion/react'
import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { Drawer } from '../../components/Drawer.tsx'
import { LogView } from '../../components/LogView.tsx'
import { MotionSwitch } from '../../components/MotionSwitch.tsx'
import { format } from '../../content/format.ts'
import { getLogText } from '../../content/logText.ts'
import { uiText } from '../../content/ui.ts'
import { getUndoEvent } from '../../core/game.ts'
import { describeUndo } from '../../core/log.ts'
import { isResultShown } from '../../core/night.ts'
import { canReorderSeats } from '../../core/seats.ts'
import type { Game } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { EditSeats } from './EditSeats.tsx'
import { PlayersBoard } from './PlayersBoard.tsx'
import { ResetPass } from './ResetPass.tsx'

type Panel = 'menu' | 'log' | 'players' | 'edit_seats' | 'reset_pass'

function isRelicUndo(game: Game): boolean {
  const undoEvent = getUndoEvent(game)
  if (!undoEvent) return false
  if (undoEvent.type === 'relic_take' || undoEvent.type === 'relic_skip') return true
  if (undoEvent.type !== 'notice_done' && undoEvent.type !== 'bonus_action' && undoEvent.type !== 'bonus_skip') return false

  for (let index = game.events.indexOf(undoEvent) - 1; index >= 0; index--) {
    const event = game.events[index]
    if (!event || event.round !== undoEvent.round) return false
    const { type } = event
    if (type === 'relic_take') return true
    if (type !== 'notice_done' && type !== 'bonus_action' && type !== 'bonus_skip' && type !== 'reorder_seats' && type !== 'next_turn') return false
  }
  return false
}

export function HostBar() {
  const { host, handover, relic } = uiText
  const { game, state } = useGame()
  const { undo, dispatch, handOver, leave } = useGameStore.getState()
  const [panel, setPanel] = useState<Panel | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const undoLine = describeUndo(game)
  const relicOfferOpen = state.relicOffer !== null
  const hideUndoDetails = relicOfferOpen || isRelicUndo(game)
  const undoLabel = hideUndoDetails
    ? relic.undo
    : undoLine ? format(host.undo, { step: getLogText(undoLine) }) : host.nothing_to_undo
  // The host turns the phone toward the Relic Keeper during the offer.
  const hideLogAndMenu = isResultShown(state) || relicOfferOpen
  const close = () => setPanel(null)

  return (
    <div className="mb-6 flex flex-wrap items-stretch gap-2 border-b border-line pb-3">
      <Button tone="secondary" className="order-last w-full py-2 text-sm sm:order-none sm:w-auto sm:min-w-0 sm:flex-1" disabled={!undoLine} onClick={undo}>
        {undoLabel}
      </Button>
      {!hideLogAndMenu && (
        <>
          <Button tone="secondary" className="flex-1 sm:flex-none" onClick={() => setPanel('log')}>{host.log}</Button>
          <Button tone="secondary" aria-label={host.menu} onClick={() => setPanel('menu')}>&#9776;</Button>
        </>
      )}

      <AnimatePresence>
        {panel === 'menu' && (
          <Drawer key="menu" title={host.menu} onClose={close}>
            <div className="grid gap-3">
              <Button tone="secondary" onClick={() => setPanel('players')}>{host.players}</Button>
              <Button tone="secondary" disabled={game.mode === 'no-card' && !game.dealt} onClick={() => void handOver({ handover: { screen: 'roles' } })}>
                {host.roles_in_game}
              </Button>
              {game.mode === 'no-card' && (
                <>
                  <Button tone="secondary" disabled={!game.dealt || state.notices.length > 0} onClick={() => void handOver({ handover: { screen: 'review' } })}>
                    {handover.review}
                  </Button>
                  {game.playerPasswords !== false && (
                    <Button tone="secondary" disabled={!game.dealt} onClick={() => setPanel('reset_pass')}>{handover.reset_pass}</Button>
                  )}
                </>
              )}
              <Button tone="secondary" disabled={!canReorderSeats(state)} onClick={() => setPanel('edit_seats')}>
                {host.edit_seats}
              </Button>
              <MotionSwitch />
              <Button tone="secondary" onClick={leave}>{host.home}</Button>
              <Button tone="danger" className="mt-6" onClick={() => setCancelling(true)}>{host.cancel_game}</Button>
            </div>
          </Drawer>
        )}
        {panel === 'log' && <Drawer key="log" title={host.log} onClose={close}><LogView game={game} /></Drawer>}
        {panel === 'players' && <Drawer key="players" title={host.players} onClose={close}><PlayersBoard /></Drawer>}
        {panel === 'edit_seats' && canReorderSeats(state) && <EditSeats key="edit_seats" onClose={close} />}
        {panel === 'reset_pass' && <ResetPass key="reset_pass" onClose={close} />}
        {cancelling && (
          <ConfirmDialog
            key="cancel"
            title={host.cancel_title}
            message={host.cancel_message}
            confirmLabel={host.cancel_game}
            danger
            onCancel={() => setCancelling(false)}
            onConfirm={() => dispatch({ type: 'cancel_game' })}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
