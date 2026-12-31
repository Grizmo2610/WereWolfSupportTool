import { useId, useState, type FormEvent } from 'react'

import { AvatarPicker } from '../../components/AvatarPicker.tsx'
import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import { toNameKey } from '../../core/setup.ts'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, type Entrance } from '../../online/protocol.ts'
import { useRoomStore } from '../../online/roomStore.ts'
import { NameField } from './NameField.tsx'
import { OnlineError } from './OnlineError.tsx'

export function SeatForm({ entrance, connected }: { entrance: Entrance; connected: boolean }) {
  const { online } = uiText
  const [name, setName] = useState('')
  const [resetting, setResetting] = useState(false)
  const [resetCode, setResetCode] = useState('')
  const [password, setPassword] = useState('')
  const [avatar, setAvatar] = useState(1)
  const [revealed, setRevealed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [rejectedName, setRejectedName] = useState('')
  const passwordId = useId()
  const resetCodeId = useId()
  const nameKey = toNameKey(name)
  const taken = nameKey !== '' && (nameKey === rejectedName || entrance.takenNames.some((item) => toNameKey(item) === nameKey))

  function changeName(next: string) {
    setName(next)
    useRoomStore.getState().clearError()
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!connected || busy || !nameKey) return
    setBusy(true)
    const store = useRoomStore.getState()
    const credentials = { name, password, ...(taken && resetting && { resetCode }) }
    const result = await (taken ? store.claimSeat(credentials) : store.join({
      ...credentials, avatar, as: entrance.phase === 'lobby' ? 'player' : 'spectator',
    }))
    setBusy(false)
    if (!result.ok && result.error === 'name_taken') setRejectedName(nameKey)
  }

  return (
    <form className="online-panel mx-auto grid max-w-lg gap-4" onSubmit={(event) => void submit(event)}>
      <p className="text-sm text-text-2">{online.room_code} <strong className="ml-1 text-base text-primary" translate="no">{entrance.code}</strong></p>
      {!taken && entrance.phase !== 'lobby' && <p className="text-sm text-text-2">Ván đang diễn ra. Bạn có thể vào xem và tham gia ván sau.</p>}
      <NameField name={name} onChange={changeName} takenNames={entrance.takenNames} />
      {taken && (
        <div className="rounded-xl border border-warning/40 bg-surface-2 p-3 text-sm">
          <p role="status" className="font-semibold text-warning">{uiText.online_errors.name_taken}</p>
          <p className="mt-1 text-text-2">{online.claim_hint}</p>
          <Button tone="secondary" className="mt-2" aria-pressed={resetting} onClick={() => {
            setResetting(!resetting)
            setPassword('')
            setResetCode('')
            useRoomStore.getState().clearError()
          }}>{online.use_reset_code}</Button>
        </div>
      )}
      {taken && resetting && (
        <div>
          <label htmlFor={resetCodeId} className="mb-2 block font-semibold">{online.reset_code}</label>
          <input id={resetCodeId} name="reset-code" inputMode="numeric" autoComplete="off" className="online-input w-full"
            pattern="[0-9]{6}" required maxLength={6} value={resetCode}
            onChange={(event) => setResetCode(event.target.value.replace(/\D/gu, ''))} />
        </div>
      )}
      <div>
        <label htmlFor={passwordId} className="mb-2 block font-semibold">{taken && resetting ? online.new_password : online.password}</label>
        <div className="flex gap-2">
          <input id={passwordId} name="seat-password" type={revealed ? 'text' : 'password'}
            autoComplete={taken && !resetting ? 'current-password' : 'new-password'} autoCapitalize="off" spellCheck={false}
            className="online-input w-full" value={password} onChange={(event) => setPassword(event.target.value)}
            required minLength={PASSWORD_MIN_LENGTH} maxLength={PASSWORD_MAX_LENGTH}
            aria-describedby={passwordId + '-hint'} />
          <Button tone="secondary" onClick={() => setRevealed(!revealed)}>
            {revealed ? online.hide_password : online.show_password}
          </Button>
        </div>
        <p id={passwordId + '-hint'} className="mt-2 text-sm text-text-2">{online.password_hint}</p>
      </div>
      {!taken && <AvatarPicker value={avatar} onChange={setAvatar} />}
      {!connected && <p role="status" className="text-sm text-warning">{online.reconnecting}</p>}
      <OnlineError />
      <Button type="submit" disabled={busy || !connected || !nameKey || password.length < PASSWORD_MIN_LENGTH || (taken && resetting && resetCode.length !== 6)}>
        {taken ? (resetting ? online.reset_and_claim : online.claim_seat) : entrance.phase === 'lobby' ? online.join_room : 'Vào xem'}
      </Button>
    </form>
  )
}
