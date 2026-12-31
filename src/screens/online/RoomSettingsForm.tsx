import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { OptionChoice } from '../../components/OptionChoice.tsx'
import { OptionSwitch } from '../../components/OptionSwitch.tsx'
import { Stepper } from '../../components/Stepper.tsx'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import {
  CHOICE_OPTION_VALUES, DEFAULT_CHOICE_OPTIONS, DEFAULT_RULE_OPTIONS, RULE_OPTION_IDS,
} from '../../core/options.ts'
import { defaultOnlineDeck } from '../../core/online/defaultDeck.ts'
import { ONLINE_READY_ROLE_IDS } from '../../core/online/readyRoles.ts'
import { completeSettings, DURATION_RANGES } from '../../core/online/settings.ts'
import { countRoles, findRoleProblems, getMaxCount, toNameKey } from '../../core/setup.ts'
import type { RoleId } from '../../core/roles/roleIds.ts'
import type { RoleCounts } from '../../core/types.ts'
import { useRoomStore, type OnlineRoom } from '../../online/roomStore.ts'
import { OnlineError } from './OnlineError.tsx'

const durations = {
  revealSeconds: 'Xem thẻ', firstNightSeconds: 'Đêm đầu', nightSeconds: 'Các đêm sau',
  discussionSeconds: 'Thảo luận', voteSeconds: 'Bỏ phiếu',
} as const
const durationIds = Object.keys(durations) as (keyof typeof durations)[]
const booleanSettings = {
  endNightEarly: 'Kết thúc đêm sớm khi mọi người đã chốt',
  openVoteAutomatically: 'Tự mở bỏ phiếu khi hết giờ',
  announceSwap: 'Báo cho cả làng khi có người bị tráo vai',
} as const
const booleanIds = Object.keys(booleanSettings) as (keyof typeof booleanSettings)[]
const options = RULE_OPTION_IDS.filter((id) => id !== 'witch_sees_victim' && id !== 'announce_saboteur')

export function RoomSettingsForm({ room, playerCount, connected, onDone }: {
  room: OnlineRoom; playerCount: number; connected: boolean; onDone: () => void
}) {
  const [settings, setSettings] = useState(() => completeSettings(room.settings))
  const [roles, setRoles] = useState<RoleCounts>(() => room.settings.roles as RoleCounts ?? defaultOnlineDeck(playerCount))
  const [rules, setRules] = useState(() => ({
    ...DEFAULT_RULE_OPTIONS, ...DEFAULT_CHOICE_OPTIONS, ...room.settings.rules as Partial<typeof DEFAULT_RULE_OPTIONS & typeof DEFAULT_CHOICE_OPTIONS>,
  }))
  const [query, setQuery] = useState('')
  const [saving, setSaving] = useState(false)
  const choices = [...ONLINE_READY_ROLE_IDS].filter((id) => toNameKey(getRoleText(id).name).includes(toNameKey(query)))
  const roleErrors = findRoleProblems('no-card', roles, playerCount)

  function changeRole(id: RoleId, amount: number) {
    setRoles((current) => ({ ...current, [id]: Math.max(0, (current[id] ?? 0) + amount) }))
  }

  return (
    <form className="grid gap-4" onSubmit={(event) => {
      event.preventDefault()
      if (saving || !connected || roleErrors.length > 0) return
      setSaving(true)
      const gameSettings = { ...settings, roles, rules }
      void useRoomStore.getState().setSettings(gameSettings).then((result) => {
        setSaving(false)
        if (result.ok) onDone()
      })
    }}>
      <fieldset className="grid gap-2">
        <legend className="mb-2 font-display text-lg font-bold">Thời gian mỗi bước</legend>
        {durationIds.map((id) => <label key={id} className="grid grid-cols-[1fr_7rem] items-center gap-2">
          <span>{durations[id]} (giây)</span>
          <input className="online-input" type="number" name={id} required
            min={DURATION_RANGES[id].min} max={DURATION_RANGES[id].max} value={settings[id]}
            onChange={(event) => setSettings({ ...settings, [id]: Number(event.currentTarget.value) })} />
        </label>)}
        {booleanIds.map((id) => <OptionSwitch key={id} label={booleanSettings[id]} checked={settings[id]}
          onChange={(value) => setSettings({ ...settings, [id]: value })} />)}
      </fieldset>
      <fieldset className="grid gap-2">
        <legend className="mb-2 font-display text-lg font-bold">Vai trong ván</legend>
        <p role="status" className="text-sm text-text-2">{countRoles(roles)}/{playerCount} thẻ đã chọn</p>
        <Button tone="secondary" onClick={() => setRoles(defaultOnlineDeck(playerCount))}>Dùng bộ vai cơ bản</Button>
        <label className="grid gap-1">Tìm vai
          <input name="role-search" type="search" autoComplete="off" value={query} className="online-input"
            onChange={(event) => setQuery(event.currentTarget.value)} />
        </label>
        <ul className="grid max-h-72 gap-2 overflow-auto overscroll-contain">
          {choices.map((id) => {
            const name = getRoleText(id).name
            const count = roles[id] ?? 0
            return <li key={id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-2">
              <span>{name}</span>
              <Stepper value={String(count)} decreaseLabel={'Bớt ' + name} increaseLabel={'Thêm ' + name}
                canDecrease={count > 0} canIncrease={count < getMaxCount(id)} onChange={(amount) => changeRole(id, amount)} />
            </li>
          })}
        </ul>
        {roleErrors.length > 0 && <p role="status" className="text-sm text-warning">Chọn đủ số thẻ và kiểm tra điều kiện của bộ vai.</p>}
      </fieldset>
      <details className="rounded-xl border border-line p-3">
        <summary className="cursor-pointer font-bold">Luật của ván</summary>
        <div className="mt-3 grid gap-2">
          {options.map((id) => <OptionSwitch key={id} label={uiText.rules[id]} checked={rules[id]}
            onChange={(value) => setRules({ ...rules, [id]: value })} />)}
          {roles.clairvoyant ? <OptionChoice label={uiText.clairvoyant_sides.label} value={rules.clairvoyant_sides}
            choices={CHOICE_OPTION_VALUES.clairvoyant_sides.map((value) => ({ value, label: uiText.clairvoyant_sides[value] }))}
            onChange={(value) => setRules({ ...rules, clairvoyant_sides: value })} /> : null}
          {roles.scapegoat && playerCount >= 2 ? <OptionChoice label={uiText.scapegoat_min_voters.label}
            value={Math.min(rules.scapegoat_min_voters, playerCount)}
            choices={CHOICE_OPTION_VALUES.scapegoat_min_voters.filter((value) => value <= playerCount).map((value) => ({ value, label: String(value) }))}
            onChange={(value) => setRules({ ...rules, scapegoat_min_voters: value })} /> : null}
        </div>
      </details>
      <OnlineError />
      <Button type="submit" disabled={!connected || saving || roleErrors.length > 0}>Lưu cài đặt phòng</Button>
    </form>
  )
}
