import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import type { Choice, LockReason, Slot, TaskView } from '../../core/online/types.ts'
import { useRoomStore } from '../../online/roomStore.ts'
import { taskName } from './gameLineText.ts'

const emptyChoice: Choice = { targetIds: [] }
const lockNames: Record<LockReason, string> = {
  dead: 'Đã chết', self: 'Không thể tự chọn', guarded_last_night: 'Đã bảo vệ đêm trước',
  stood_last_night: 'Đã thay thế đêm trước', no_three: 'Không đủ ba người',
  wolf_teammate: 'Cùng đàn Sói', in_cult: 'Đã theo giáo phái', doused: 'Đã tẩm xăng', prince_shown: 'Đã lộ vai Hoàng Tử',
}

export function NightTask({ task, disabled, name }: { task: TaskView; disabled: boolean; name: (id: string) => string }) {
  const [pending, setPending] = useState(false)
  const choice = task.submission?.choice ?? emptyChoice
  const locked = task.submission?.locked === true
  const inactive = disabled || pending || (locked && task.lockIsFinal)
  const { targetIds } = choice
  const maxPicks = task.maxTargets + Number(task.can.extraBite === true)
  const selected = choice.extraBite ? [...targetIds, choice.extraBite] : targetIds

  async function submit(next: Choice | null, isLocked: boolean) {
    setPending(true)
    try {
      await useRoomStore.getState().play({ type: 'submit', task: task.id, choice: next, locked: isLocked })
    } finally {
      setPending(false)
    }
  }

  function pick(id: string) {
    const adding = !selected.includes(id)
    if (adding && maxPicks > 1 && selected.length === maxPicks) return
    const next = adding ? [...(maxPicks === 1 ? [] : selected), id] : selected.filter((one) => one !== id)
    void submit(next.length === 0 ? null : {
      targetIds: next.slice(0, task.maxTargets), extraBite: next[task.maxTargets], convert: choice.convert,
    }, false)
  }

  function choosePotion(kind: 'save' | 'poison', id: string) {
    const selectedId = choice[kind] === id ? undefined : id
    const other = kind === 'save' ? 'poison' : 'save'
    const otherId = task.can.bothPotions ? choice[other] : undefined
    void submit(selectedId || otherId ? { targetIds: [], [kind]: selectedId, [other]: otherId } : null, false)
  }

  const incomplete = task.kind === 'witch' ? !choice.save && !choice.poison : task.kind === 'side' ? !choice.side
    : task.kind === 'direction' ? !choice.direction : !choice.burn && (targetIds.length < task.minTargets || selected.length > maxPicks)
  return (
    <section className="online-panel grid gap-2">
      <h3 className="font-bold">{taskName(task.id)}</h3>
      {task.kind === 'side' || task.kind === 'direction' ? (
        <div className="flex flex-wrap gap-2">
          {task.kind === 'side' ? (['wolf', 'village'] as const).map((side) => (
            <Button key={side} tone="secondary" disabled={inactive} aria-pressed={choice.side === side}
              onClick={() => void submit({ targetIds: [], side }, false)}>{side === 'wolf' ? 'Theo Sói' : 'Theo Dân làng'}</Button>
          )) : (['left', 'right'] as const).map((direction) => (
            <Button key={direction} tone="secondary" disabled={inactive} aria-pressed={choice.direction === direction}
              onClick={() => void submit({ targetIds: [], direction }, false)}>{direction === 'left' ? 'Bên trái' : 'Bên phải'}</Button>
          ))}
        </div>
      ) : task.kind === 'witch' ? (
        <>
          {task.can.save && <><p>Cứu</p><TargetButtons slots={task.slots} name={name} disabled={inactive}
            selected={choice.save ? [choice.save] : []} pick={(id) => choosePotion('save', id)} /></>}
          {task.can.poison && <><p>Đầu độc</p><TargetButtons slots={task.poisonSlots ?? task.slots} name={name} disabled={inactive}
            selected={choice.poison ? [choice.poison] : []} pick={(id) => choosePotion('poison', id)} /></>}
        </>
      ) : <TargetButtons slots={task.slots} name={name} disabled={inactive} selected={selected} pick={pick} />}
      {task.kind === 'arson' && <Button tone="secondary" disabled={inactive} aria-pressed={choice.burn === true}
        onClick={() => void submit(choice.burn ? null : { targetIds: [], burn: true }, false)}>Đốt</Button>}
      {task.can.convert && <Button tone="secondary" disabled={inactive || targetIds.length === 0} aria-pressed={choice.convert === true}
        onClick={() => void submit({ ...choice, convert: !choice.convert }, false)}>Dùng kỹ năng Sói Đầu Đàn</Button>}
      {locked && <p role="status">Đã chốt lựa chọn.</p>}
      {locked && task.submission?.choice === null && <p className="text-sm text-text-2">Bạn đã bỏ qua.</p>}
      <div className="flex flex-wrap gap-2">
        {!task.required && <Button tone="secondary" disabled={inactive} onClick={() => void submit(null, true)}>Bỏ qua</Button>}
        <Button disabled={inactive || incomplete} onClick={() => void submit(choice, true)}>Chốt lựa chọn</Button>
      </div>
    </section>
  )
}

export function TargetButtons({ slots, name, disabled, selected, pick }: {
  slots: readonly Slot[]; name: (id: string) => string; disabled: boolean; selected: readonly string[]; pick: (id: string) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {slots.map(({ playerId, lock }) => (
        <Button key={playerId} tone={selected.includes(playerId) ? 'primary' : 'secondary'} disabled={disabled || lock !== undefined}
          aria-pressed={selected.includes(playerId)} className="min-w-0 wrap-anywhere" onClick={() => pick(playerId)}>
          {name(playerId)}
          {lock && <span className="block text-xs font-normal">{lockNames[lock]}</span>}
        </Button>
      ))}
    </div>
  )
}
