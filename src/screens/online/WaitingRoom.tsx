import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { useRoomStore, type OnlineRoom } from '../../online/roomStore.ts'
import { OnlineDialog } from './OnlineDialog.tsx'
import { OnlineError } from './OnlineError.tsx'
import { PlayerRoster } from './PlayerRoster.tsx'
import { ProfileForm } from './ProfileForm.tsx'
import { RoomAdmin, RoomSeatOrder } from './RoomAdmin.tsx'
import { RoomChat } from './RoomChat.tsx'
import { RoomInvite } from './RoomInvite.tsx'

type RoomPanel = { kind: 'profile' | 'order' | 'leave' } | { kind: 'member'; id: string }

export function WaitingRoom({ room, connected }: { room: OnlineRoom; connected: boolean }) {
  const { online } = uiText
  const [panel, setPanel] = useState<RoomPanel>()
  const [leaving, setLeaving] = useState(false)
  const me = room.members.find((member) => member.isYou)
  const isHost = room.hostId === room.youId
  const sorted = room.members.toSorted((a, b) => (a.seat ?? Infinity) - (b.seat ?? Infinity))
  const playerCount = sorted.filter((member) => member.seat !== null).length
  const target = panel?.kind === 'member' ? sorted.find((member) => member.id === panel.id) : undefined
  const canChangeLobby = connected && room.phase === 'lobby'

  function show(next: RoomPanel) {
    useRoomStore.getState().clearError()
    setPanel(next)
  }

  async function leave() {
    if (leaving || !connected) return
    setLeaving(true)
    await useRoomStore.getState().leaveRoom()
    setLeaving(false)
  }

  return (
    <>
      <RoomInvite code={room.code} />
      {!connected && <p role="status" className="mb-3 rounded-xl border border-warning/40 bg-surface-2 p-3 text-sm text-warning">{online.reconnecting}</p>}
      <div className="online-lobby">
        <div className="online-roster-column min-w-0">
          <PlayerRoster members={sorted} canManage={canChangeLobby && isHost} onManage={(member) => show({ kind: 'member', id: member.id })} />
        </div>
        <div className="online-chat-column min-w-0"><RoomChat youId={room.youId} connected={connected} /></div>
        <section className="online-panel online-actions-column grid content-start gap-3" aria-label={online.settings}>
          <div className="flex flex-wrap gap-2">
            {me && <Button tone="secondary" disabled={!canChangeLobby} onClick={() => show({ kind: 'profile' })}>{online.edit_profile}</Button>}
            {isHost && (
              <Button tone="secondary" disabled={!canChangeLobby || playerCount < 2} onClick={() => show({ kind: 'order' })}>{online.sort_seats}</Button>
            )}
            <Button tone="danger" disabled={!connected} onClick={() => show({ kind: 'leave' })}>{online.leave}</Button>
          </div>
          {isHost && (
            <div className="grid gap-2 border-t border-line pt-3">
              <h2 className="font-display text-lg font-bold">{online.settings}</h2>
              <p className="text-sm text-text-2">{online.settings_pending}</p>
              <Button disabled aria-describedby="online-start-note">{online.start}</Button>
              <p id="online-start-note" className="text-sm text-text-2">{online.start_unavailable}</p>
            </div>
          )}
        </section>
      </div>

      {panel?.kind === 'profile' && me && (
        <OnlineDialog title={online.edit_profile} onClose={() => setPanel(undefined)}>
          {(close) => <ProfileForm member={me} onDone={close} />}
        </OnlineDialog>
      )}
      {panel?.kind === 'order' && (
        <OnlineDialog title={online.sort_seats} onClose={() => setPanel(undefined)}>
          {(close) => <RoomSeatOrder members={sorted} onDone={close} />}
        </OnlineDialog>
      )}
      {panel?.kind === 'member' && (
        <OnlineDialog title={target ? format(online.manage_member, { name: target.name }) : online.manage} onClose={() => setPanel(undefined)}>
          {(close) => target ? <RoomAdmin member={target} onDone={close} /> : <OnlineError fallback={{ code: 'unknown_member' }} />}
        </OnlineDialog>
      )}
      {panel?.kind === 'leave' && (
        <OnlineDialog title={online.leave} onClose={() => setPanel(undefined)}>
          {(close) => (
            <div className="grid gap-3">
              <p>{online.leave_confirm}</p>
              <OnlineError />
              <Button tone="danger" disabled={!connected || leaving} onClick={() => {
                close()
                void leave()
              }}>{online.leave}</Button>
            </div>
          )}
        </OnlineDialog>
      )}
    </>
  )
}
