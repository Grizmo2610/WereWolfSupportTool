import { Stepper } from '../../components/Stepper.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { GENERAL_OPTION_IDS } from '../../core/options.ts'
import { OptionSwitch } from './OptionSwitch.tsx'
import type { GameDraft } from './useGameDraft.ts'

const MIN_MINUTES = 1
const MAX_MINUTES = 30

export function RulesStep({ draft }: { draft: GameDraft }) {
  const { setup, common } = uiText
  const { minutes } = draft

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
          {GENERAL_OPTION_IDS.map((id) => (
            <OptionSwitch key={id} label={uiText.rules[id]} checked={draft.options[id]} onChange={() => draft.toggleOption(id)} />
          ))}
          {draft.mode === 'no-card' && (
            <OptionSwitch label={setup.player_passwords} checked={draft.playerPasswords} onChange={draft.setPlayerPasswords} />
          )}
        </div>
      </section>
    </div>
  )
}
