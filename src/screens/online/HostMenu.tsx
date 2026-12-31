import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import type { ClientView } from '../../core/online/types.ts'
import { useRoomStore, type OnlineRoom } from '../../online/roomStore.ts'
import { OnlineDialog } from './OnlineDialog.tsx'
import { RoomAdmin } from './RoomAdmin.tsx'

export function HostMenu({ room, game, connected, onCancelGame, onClose }: {
  room: OnlineRoom; game: ClientView; connected: boolean; onCancelGame: () => void; onClose: () => void
}) {
  const { online_game: text } = uiText
  const [memberId, setMemberId] = useState<string>()
  const member = room.members.find(({ id }) => id === memberId)
  const store = useRoomStore.getState()
  const canPause = !['paused', 'resolving', 'end', 'error'].includes(game.phase)
  return (
    <OnlineDialog title={member?.name ?? text.host_menu} onClose={onClose}>
      {(close) => member ? <RoomAdmin member={member} onDone={close} canRemove={game.phase === 'end'} /> : (
        <div className="grid gap-4">
          <div className="grid gap-2 sm:grid-cols-2">
            {game.phase === 'discussion' && <Button tone="secondary" disabled={!connected} onClick={() => {
              close()
              void store.gameHost('add_time')
            }}>{text.add_time}</Button>}
            {canPause && <Button tone="secondary" disabled={!connected} onClick={() => {
              close()
              void store.gameHost('pause')
            }}>{text.pause}</Button>}
            {game.phase !== 'end' && <Button tone="danger" disabled={!connected} onClick={() => {
              close()
              onCancelGame()
            }}>{text.cancel_game}</Button>}
          </div>
          <section>
            <h3 className="mb-2 font-bold">{text.manage_players}</h3>
            <div className="grid grid-cols-2 gap-2">
              {room.members.filter(({ isYou }) => !isYou).map(({ id, name }) => (
                <Button key={id} tone="secondary" className="min-w-0 wrap-anywhere" onClick={() => setMemberId(id)}>{name}</Button>
              ))}
            </div>
          </section>
        </div>
      )}
    </OnlineDialog>
  )
}
