import { useId, useState } from 'react'

import { GearIcon } from '../../components/GearIcon.tsx'
import { RoleRow } from '../../components/RoleRow.tsx'
import { Stepper } from '../../components/Stepper.tsx'
import { format } from '../../content/format.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { getRoleOptions } from '../../core/options.ts'
import type { RoleId } from '../../core/roles/roleIds.ts'
import { getMaxCount } from '../../core/setup.ts'
import { OptionSwitch } from './OptionSwitch.tsx'
import type { GameDraft } from './useGameDraft.ts'

export function RolePickerRow({ roleId, draft }: { roleId: RoleId; draft: GameDraft }) {
  const { common, setup } = uiText
  const [open, setOpen] = useState(false)
  const settingsId = useId()
  const { name } = getRoleText(roleId)
  const count = draft.roleCounts[roleId] ?? 0
  const optionIds = count > 0 ? getRoleOptions(roleId) : []

  const gear = optionIds.length > 0 && (
    <button
      type="button"
      aria-label={format(setup.role_settings, { name })}
      aria-expanded={open}
      aria-controls={settingsId}
      onClick={() => setOpen(!open)}
      className={`grid size-12 shrink-0 place-items-center rounded-xl border bg-elevated ${open ? 'border-primary text-primary' : 'border-line-strong text-text-2'}`}
    >
      <GearIcon />
    </button>
  )

  return (
    <RoleRow
      roleId={roleId}
      aside={gear}
      details={open && optionIds.length > 0 && (
        <div id={settingsId} className="mt-3 space-y-2">
          {optionIds.map((id) => <OptionSwitch key={id} id={id} draft={draft} />)}
        </div>
      )}
    >
      <Stepper
        value={String(count)}
        decreaseLabel={format(common.decrease, { name })}
        increaseLabel={format(common.increase, { name })}
        canDecrease={count > 0}
        canIncrease={count < getMaxCount(roleId)}
        onChange={(step) => draft.changeRole(roleId, step)}
      />
    </RoleRow>
  )
}
