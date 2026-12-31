import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { Page } from '../../components/Page.tsx'
import { UpdateNotice } from '../../components/UpdateNotice.tsx'
import { VillageScene } from '../../components/VillageScene.tsx'
import { uiText } from '../../content/ui.ts'
import { normalizeRoomCode } from '../../online/protocol.ts'
import { useRoomStore } from '../../online/roomStore.ts'
import { useBackButton } from '../../platform/backButton.ts'
import { SettingsButton } from '../menu/SettingsButton.tsx'
import { OnlineError } from './OnlineError.tsx'
import { RoomEntry } from './RoomEntry.tsx'
import { SeatForm } from './SeatForm.tsx'
import { WaitingRoom } from './WaitingRoom.tsx'
import { GameRoom } from './GameRoom.tsx'
import { getRoomRoute, goBackFromOnline, goToRoom } from './roomLocation.ts'
import './OnlineScreen.css'

const CONNECTION_NOTICE_MS = 6_000

export default function OnlineScreen() {
  const { online, common } = uiText
  const route = getRoomRoute()
  const code = useRoomStore((store) => store.code)
  const room = useRoomStore((store) => store.room)
  const entrance = useRoomStore((store) => store.entrance)
  const status = useRoomStore((store) => store.status)
  const available = useRoomStore((store) => store.isAvailable)
  const closedReason = useRoomStore((store) => store.closedReason)
  const [creating, setCreating] = useState(false)
  const [slow, setSlow] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const currentRoom = code !== null && route !== null && code === normalizeRoomCode(route)
  const lobby = currentRoom && room && status !== 'closed'
  const hasEntrance = currentRoom && entrance && status !== 'closed'
  const gameId = lobby ? room.gameId : null
  const title = lobby ? online.lobby : hasEntrance ? online.seat_title : online.title

  function back() {
    goBackFromOnline(route !== null)
  }

  useBackButton(back)
  const onEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open]')) back()
  })

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => onEscape(event)
    window.addEventListener('keydown', handleEscape)
    return () => {
      window.removeEventListener('keydown', handleEscape)
      useRoomStore.getState().disconnect()
    }
  }, [])

  useEffect(() => {
    const store = useRoomStore.getState()
    if (route === null) {
      store.disconnect()
    } else if (!store.code || store.code !== normalizeRoomCode(route)) {
      store.disconnect()
      store.openRoom(route)
    }
  }, [route])

  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [route, title, gameId])

  useEffect(() => {
    if (status !== 'connecting') return
    const timer = window.setTimeout(() => setSlow(true), CONNECTION_NOTICE_MS)
    return () => {
      window.clearTimeout(timer)
      setSlow(false)
    }
  }, [status, route])

  async function createRoom() {
    setCreating(true)
    const result = await useRoomStore.getState().createRoom()
    setCreating(false)
    if (!result.ok) return
    const store = useRoomStore.getState()
    if (window.location.hash === '#/phong' && store.code) goToRoom(store.code)
    else {
      store.disconnect()
      const next = getRoomRoute()
      if (next !== null) store.openRoom(next)
    }
  }

  function retry() {
    if (route === null) return
    setSlow(false)
    const store = useRoomStore.getState()
    if (store.status === 'closed') store.reconnect()
    else store.openRoom(route)
  }

  if (available && lobby && room.game) {
    return <GameRoom key={room.gameId} room={room} game={room.game} connected={status === 'open'} heading={heading} onBack={back} />
  }
  return (
    <Page backdrop={<VillageScene />}>
      <div className="online-page mx-auto max-w-6xl">
        <UpdateNotice postponed />
        <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h1 ref={heading} tabIndex={-1} className="font-display text-3xl font-extrabold">{title}</h1>
          <div className="flex gap-2">
            <Button tone="secondary" onClick={back}>{route === null ? online.home : common.back}</Button>
            <SettingsButton />
          </div>
        </header>
        {available ? (
          route === null ? <RoomEntry creating={creating} onCreate={() => void createRoom()} /> :
            lobby ? <WaitingRoom key={code} room={room} connected={status === 'open'} /> :
            hasEntrance ? <SeatForm key={code} entrance={entrance} connected={status === 'open'} /> :
            <div className="online-panel mx-auto grid max-w-lg gap-3">
              {status === 'connecting' && <p role="status">{online.connecting}</p>}
              <OnlineError fallback={closedReason ? { code: closedReason } : status === 'connecting' && slow ? { code: 'network' } : undefined} />
              {((status === 'connecting' && slow) || closedReason === 'disconnected' || closedReason === 'unreachable' || closedReason === 'replaced') && (
                <Button tone="secondary" onClick={retry}>{closedReason === 'replaced' ? online.retake_seat : online.retry}</Button>
              )}
            </div>
        ) : <OnlineError fallback={{ code: 'unavailable' }} />}
      </div>
    </Page>
  )
}
