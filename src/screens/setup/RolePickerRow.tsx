import { useId, useState } from 'react'

import { Collapse } from '../../components/Collapse.tsx'
import { GearIcon } from '../../components/GearIcon.tsx'
import { OptionChoice } from '../../components/OptionChoice.tsx'
import { OptionSwitch } from '../../components/OptionSwitch.tsx'
import { RoleRow } from '../../components/RoleRow.tsx'
import { Stepper } from '../../components/Stepper.tsx'
import { format } from '../../content/format.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import {
  CHOICE_OPTION_VALUES, getRoleChoices, getRoleOptions, type ChoiceOptionId, type RoleRuleOptionId,
} from '../../core/options.ts'
import type { RoleId } from '../../core/roles/roleIds.ts'
import { getMaxCount } from '../../core/setup.ts'
import { OptionHelpDialog } from './OptionHelpDialog.tsx'
import type { GameDraft } from './useGameDraft.ts'

export function RolePickerRow({ roleId, draft }: { roleId: RoleId; draft: GameDraft }) {
  const { common, setup } = uiText
  const [open, setOpen] = useState(false)
  const [helpOption, setHelpOption] = useState<RoleRuleOptionId | null>(null)
  const settingsId = useId()
  const { name } = getRoleText(roleId)
  const count = draft.roleCounts[roleId] ?? 0
  const optionIds = count > 0 && roleId !== 'wolf_cub' ? getRoleOptions(roleId) : []
  const choiceIds = count > 0 ? getRoleChoices(roleId) : []
  const hasSettings = optionIds.length > 0 || choiceIds.length > 0

  const gear = hasSettings && (
    <button
      type="button"
      aria-label={format(setup.role_settings, { name })}
      aria-expanded={open}
      aria-controls={settingsId}
      onClick={() => setOpen(!open)}
      className={`grid size-12 shrink-0 place-items-center rounded-xl border bg-elevated transition-colors duration-200 [&>svg]:transition-[rotate] [&>svg]:duration-300 ${open ? 'border-primary text-primary [&>svg]:rotate-90' : 'border-line-strong text-text-2'}`}
    >
      <GearIcon />
    </button>
  )

  return (
    <RoleRow
      roleId={roleId}
      aside={gear}
      details={hasSettings && (
        <Collapse id={settingsId} open={open}>
          <div className="space-y-2 pt-3">
            {optionIds.map((id) => (
              <OptionSwitch
                key={id}
                label={uiText.rules[id]}
                checked={draft.options[id]}
                onChange={() => draft.toggleOption(id)}
                help={{ label: format(uiText.option_help.open, { option: uiText.rules[id] }), onOpen: () => setHelpOption(id) }}
              />
            ))}
            {choiceIds.map((id) => <RoleChoice key={id} id={id} draft={draft} />)}
          </div>
          {helpOption && <OptionHelpDialog option={helpOption} onClose={() => setHelpOption(null)} />}
        </Collapse>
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

function RoleChoice({ id, draft }: { id: ChoiceOptionId; draft: GameDraft }) {
  if (id === 'scapegoat_min_voters') {
    const playerCount = draft.players.length
    const text = uiText[id]
    return (
      <OptionChoice
        label={text.label}
        value={Math.min(draft.options[id], playerCount)}
        choices={CHOICE_OPTION_VALUES[id].filter((value) => value <= playerCount)
          .map((value) => ({ value, label: String(value), hint: text.hint }))}
        onChange={(value) => draft.chooseOption(id, value)}
      />
    )
  }
  return (
    <OptionChoice
      label={uiText[id].label}
      value={draft.options[id]}
      choices={CHOICE_OPTION_VALUES[id].map((value) => ({ value, label: uiText[id][value], hint: uiText[id][`${value}_hint`] }))}
      onChange={(value) => draft.chooseOption(id, value)}
    />
  )
}
