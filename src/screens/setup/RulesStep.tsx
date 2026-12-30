import { useState } from 'react'

import { OptionSwitch } from '../../components/OptionSwitch.tsx'
import { Stepper } from '../../components/Stepper.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { OptionHelpDialog } from './OptionHelpDialog.tsx'
import type { GameDraft } from './useGameDraft.ts'

const MIN_MINUTES = 1
const MAX_MINUTES = 30

export function RulesStep({ draft }: { draft: GameDraft }) {
  const { setup, common } = uiText
  const { minutes, options } = draft
  const [showCubHelp, setShowCubHelp] = useState(false)
  const showCubOption = options.reveal_role_on_death && (draft.roleCounts.wolf_cub ?? 0) > 0

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 text-lg font-bold">{setup.time_heading}</h2>
        <Stepper
          value={format(setup.time_value, { minutes })}
          decreaseLabel={format(common.decrease, { name: setup.minute })}
          increaseLabel={format(common.increase, { name: setup.minute })}
          canDecrease={minutes > MIN_MINUTES}
          canIncrease={minutes < MAX_MINUTES}
          onChange={(step) => draft.setMinutes(minutes + step)}
        />
      </section>
      <section>
        <h2 className="mb-3 text-lg font-bold">{setup.rules_heading}</h2>
        <div className="space-y-2">
          <OptionSwitch
            label={uiText.rules.reveal_role_on_death}
            checked={options.reveal_role_on_death}
            onChange={() => draft.toggleOption('reveal_role_on_death')}
          />
          {showCubOption && (
            <OptionSwitch
              label={uiText.rules.wolf_cub_lynch}
              checked={options.wolf_cub_lynch}
              onChange={() => draft.toggleOption('wolf_cub_lynch')}
              help={{
                label: format(uiText.option_help.open, { option: uiText.rules.wolf_cub_lynch }),
                onOpen: () => setShowCubHelp(true),
              }}
            />
          )}
          {showCubOption && showCubHelp && <OptionHelpDialog option="wolf_cub_lynch" onClose={() => setShowCubHelp(false)} />}
          {draft.mode === 'no-card' && (
            <OptionSwitch label={setup.player_passwords} checked={draft.playerPasswords} onChange={draft.setPlayerPasswords} />
          )}
        </div>
      </section>
    </div>
  )
}
