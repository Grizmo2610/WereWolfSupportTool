import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { SeatArranger } from '../../components/SeatArranger.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { useRoomStore, type OnlineMember } from '../../online/roomStore.ts'
import { OnlineError } from './OnlineError.tsx'

const MEMBER_ACTIONS = [
  { action: 'transferHost', label: 'transfer_host', confirm: 'transfer_confirm' },
  { action: 'allowPasswordReset', label: 'allow_reset', confirm: 'reset_confirm' },
  { action: 'removeMember', label: 'remove_member', confirm: 'remove_confirm' },
] as const

export function RoomAdmin({ member, onDone, canRemove = true }: { member: OnlineMember; onDone: () => void; canRemove?: boolean }) {
  const { online, common } = uiText
  const [resetCode, setResetCode] = useState<string>()
  const [selected, setSelected] = useState<(typeof MEMBER_ACTIONS)[number]>()
  const [busy, setBusy] = useState(false)
  const canManage = useRoomStore((store) => store.status === 'open' && store.room?.hostId === store.room?.youId)

  async function confirm() {
    if (!selected || !canManage || busy) return
    setBusy(true)
    const result = await useRoomStore.getState()[selected.action](member.id)
    setBusy(false)
    if (result.ok && 'resetCode' in result && result.resetCode) setResetCode(result.resetCode)
    else if (result.ok) onDone()
  }

  return (
    <div className="grid gap-3">
      {resetCode ? (
        <div className="grid gap-2">
          <label htmlFor="host-reset-code" className="font-semibold">{online.reset_code}</label>
          <input id="host-reset-code" className="online-input font-display tracking-widest" readOnly value={resetCode}
            onFocus={(event) => event.currentTarget.select()} />
          <p className="text-sm text-text-2">{format(online.reset_code_share, { name: member.name })}</p>
        </div>
      ) : selected ? (
        <>
          <p className="wrap-anywhere">{format(online[selected.confirm], { name: member.name })}</p>
          <Button tone={selected.action === 'removeMember' ? 'danger' : 'primary'}
            disabled={!canManage || busy} onClick={() => void confirm()}>{online[selected.label]}</Button>
          <Button tone="secondary" disabled={busy} onClick={() => setSelected(undefined)}>{common.cancel}</Button>
        </>
      ) : MEMBER_ACTIONS.filter(({ action }) =>
        (action !== 'transferHost' || member.kind === 'player') && (action !== 'removeMember' || canRemove)).map((item) => {
        const resetPending = item.action === 'allowPasswordReset' && member.canResetPassword
        return (
          <Button key={item.action} tone="secondary" disabled={!canManage} onClick={() => setSelected(item)}>
            {resetPending ? online.renew_reset_code : online[item.label]}
          </Button>
        )
      })}
      <OnlineError />
    </div>
  )
}

export function RoomSeatOrder({ members, onDone }: { members: readonly OnlineMember[]; onDone: () => void }) {
  const [order, setOrder] = useState(() => members.filter((member) => member.seat !== null).map((member) => member.id))
  const [busy, setBusy] = useState(false)
  const canManage = useRoomStore((store) => store.status === 'open' && store.room?.hostId === store.room?.youId)
  const playerNames = new Map(members.filter((member) => member.seat !== null).map((member) => [member.id, member.name]))
  const isCurrent = order.length === playerNames.size && order.every((id) => playerNames.has(id))
  const players = order.map((id) => ({ id, name: playerNames.get(id) ?? '', isAlive: true }))

  async function save() {
    if (!canManage || !isCurrent || busy) return
    setBusy(true)
    const result = await useRoomStore.getState().setSeatOrder(order)
    setBusy(false)
    if (result.ok) onDone()
  }

  return (
    <div className="grid gap-3">
      {isCurrent ? <SeatArranger players={players} onChange={setOrder} /> : null}
      <OnlineError fallback={isCurrent ? undefined : { code: 'seat_order_outdated' }} />
      <Button disabled={!canManage || !isCurrent || busy} onClick={() => void save()}>{uiText.online.save_seats}</Button>
    </div>
  )
}
