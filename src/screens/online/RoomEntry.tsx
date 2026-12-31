import { useId, useState, type FormEvent } from 'react'

import { AvatarImage } from '../../components/AvatarPicker.tsx'
import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import { normalizeRoomCode, ROOM_CODE_LENGTH } from '../../online/protocol.ts'
import { useRoomStore } from '../../online/roomStore.ts'
import { OnlineError } from './OnlineError.tsx'
import { goToRoom } from './roomLocation.ts'

export function RoomEntry({ creating, onCreate }: { creating: boolean; onCreate: () => void }) {
  const { online } = uiText
  const savedSeats = useRoomStore((store) => store.savedSeats)
  const [code, setCode] = useState('')
  const [invalid, setInvalid] = useState(false)
  const codeId = useId()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalized = normalizeRoomCode(code)
    if (normalized) goToRoom(normalized)
    else {
      setInvalid(true)
      document.getElementById(codeId)?.focus()
    }
  }

  return (
    <div className="mx-auto grid max-w-lg gap-4">
      <div className="online-panel grid gap-4">
        <Button disabled={creating} onClick={onCreate}>{creating ? online.creating : online.create_room}</Button>
        <form onSubmit={submit} className="grid gap-2 border-t border-line pt-4">
          <label htmlFor={codeId} className="font-semibold">{online.room_code}</label>
          <div className="flex flex-wrap gap-2">
            <input
              id={codeId}
              name="room-code"
              className="online-input min-w-32 flex-1 font-display tracking-widest"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              translate="no"
              aria-describedby={codeId + '-hint'}
              aria-invalid={invalid}
              value={code}
              onChange={(event) => {
                setInvalid(false)
                setCode(event.target.value.replace(/\s/gu, '').toUpperCase().slice(0, ROOM_CODE_LENGTH))
              }}
            />
            <Button tone="secondary" type="submit" disabled={creating}>{online.join_room}</Button>
          </div>
          <p id={codeId + '-hint'} className="text-sm text-text-2">{online.code_hint}</p>
        </form>
        <OnlineError fallback={invalid ? { code: 'bad_code' } : undefined} />
      </div>
      {savedSeats.length > 0 && (
        <section className="online-panel">
          <h2 className="mb-3 text-lg font-bold">{online.saved_rooms}</h2>
          <ul className="grid gap-2">
            {savedSeats.map((seat) => (
              <li key={seat.code}>
                <Button disabled={creating} tone="secondary" className="flex w-full items-center gap-2 text-left"
                  onClick={() => goToRoom(seat.code)}>
                  <AvatarImage avatar={seat.avatar} size={32} />
                  <span className="min-w-0 flex-1 wrap-anywhere">{seat.name}</span>
                  <span className="font-display text-sm text-primary" translate="no">{seat.code}</span>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="px-1 text-sm text-text-2">{online.browser_hint}</p>
    </div>
  )
}
