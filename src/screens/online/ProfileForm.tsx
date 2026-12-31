import { useState, type FormEvent } from 'react'

import { AvatarPicker } from '../../components/AvatarPicker.tsx'
import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import { useRoomStore, type OnlineMember } from '../../online/roomStore.ts'
import { NameField } from './NameField.tsx'
import { OnlineError } from './OnlineError.tsx'

export function ProfileForm({ member, onDone }: { member: OnlineMember; onDone: () => void }) {
  const [name, setName] = useState(member.name)
  const [avatar, setAvatar] = useState(member.avatar)
  const [busy, setBusy] = useState(false)
  const connected = useRoomStore((store) => store.status === 'open')
  const members = useRoomStore((store) => store.room?.members)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!connected || busy || !name.trim()) return
    setBusy(true)
    const result = await useRoomStore.getState().setProfile({ name, avatar })
    setBusy(false)
    if (result.ok) onDone()
  }

  return (
    <form className="grid gap-4" onSubmit={(event) => void save(event)}>
      <NameField name={name} onChange={(value) => {
        setName(value)
        useRoomStore.getState().clearError()
      }} takenNames={members?.filter((other) => !other.isYou).map((other) => other.name) ?? []} />
      <AvatarPicker value={avatar} onChange={setAvatar} />
      <OnlineError />
      <Button type="submit" disabled={busy || !connected || !name.trim()}>{uiText.online.save_profile}</Button>
    </form>
  )
}
