import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { Drawer } from '../../components/Drawer.tsx'
import { LogView } from '../../components/LogView.tsx'
import { RoleRow } from '../../components/RoleRow.tsx'
import { RolesByFaction } from '../../components/RolesByFaction.tsx'
import { format } from '../../content/format.ts'
import { getLogText } from '../../content/logText.ts'
import { uiText } from '../../content/ui.ts'
import { describeUndo } from '../../core/log.ts'
import { isResultShown } from '../../core/night.ts'
import { ROLE_IDS } from '../../core/roles/roleIds.ts'
import { canReorderSeats } from '../../core/seats.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { EditSeats } from './EditSeats.tsx'
import { PlayersBoard } from './PlayersBoard.tsx'

type Panel = 'menu' | 'log' | 'players' | 'roles_in_game' | 'edit_seats'

const MENU_PANELS = ['players', 'roles_in_game'] as const

export function HostBar() {
  const { host } = uiText
  const { game, state } = useGame()
  const { undo, dispatch, leave } = useGameStore.getState()
  const [panel, setPanel] = useState<Panel | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const undoLine = describeUndo(game)
  const close = () => setPanel(null)

  return (
    <div className="mb-6 flex flex-wrap items-stretch gap-2 border-b border-line pb-3">
      <Button tone="secondary" className="order-last w-full py-2 text-sm sm:order-none sm:w-auto sm:min-w-0 sm:flex-1" disabled={!undoLine} onClick={undo}>
        {undoLine ? format(host.undo, { step: getLogText(undoLine) }) : host.nothing_to_undo}
      </Button>
      {!isResultShown(state) && (
        <>
          <Button tone="secondary" className="flex-1 sm:flex-none" onClick={() => setPanel('log')}>{host.log}</Button>
          <Button tone="secondary" aria-label={host.menu} onClick={() => setPanel('menu')}>&#9776;</Button>
        </>
      )}

      {panel === 'menu' && (
        <Drawer title={host.menu} onClose={close}>
          <div className="grid gap-3">
            {MENU_PANELS.map((id) => (
              <Button key={id} tone="secondary" onClick={() => setPanel(id)}>{host[id]}</Button>
            ))}
            <Button tone="secondary" disabled={!canReorderSeats(state)} onClick={() => setPanel('edit_seats')}>
              {host.edit_seats}
            </Button>
            <Button tone="secondary" onClick={leave}>{host.home}</Button>
            <Button tone="danger" className="mt-6" onClick={() => setCancelling(true)}>{host.cancel_game}</Button>
          </div>
        </Drawer>
      )}
      {panel === 'log' && <Drawer title={host.log} onClose={close}><LogView game={game} /></Drawer>}
      {panel === 'players' && <Drawer title={host.players} onClose={close}><PlayersBoard /></Drawer>}
      {panel === 'edit_seats' && canReorderSeats(state) && <EditSeats onClose={close} />}
      {panel === 'roles_in_game' && (
        <Drawer title={host.roles_in_game} onClose={close}>
          <RolesByFaction
            roleIds={ROLE_IDS.filter((id) => (game.roleCounts[id] ?? 0) > 0)}
            renderRole={(id) => <RoleRow key={id} roleId={id} />}
          />
        </Drawer>
      )}
      {cancelling && (
        <ConfirmDialog
          title={host.cancel_title}
          message={host.cancel_message}
          confirmLabel={host.cancel_game}
          danger
          onCancel={() => setCancelling(false)}
          onConfirm={() => dispatch({ type: 'cancel_game' })}
        />
      )}
    </div>
  )
}
