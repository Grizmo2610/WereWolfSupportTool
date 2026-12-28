import { Stepper } from '../../components/Stepper.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { RULE_OPTION_IDS } from '../../core/options.ts'
import type { GameDraft } from './useGameDraft.ts'

const MIN_MINUTES = 1
const MAX_MINUTES = 30

export function RulesStep({ draft }: { draft: GameDraft }) {
  const { setup, common, rules } = uiText
  const { minutes, options } = draft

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
          {RULE_OPTION_IDS.map((id) => (
            <label key={id} className="flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-surface-2 px-4 py-3">
              <span>{rules[id]}</span>
              <input
                type="checkbox"
                role="switch"
                checked={options[id]}
                onChange={() => draft.toggleOption(id)}
                className="size-6 shrink-0 accent-primary"
              />
            </label>
          ))}
        </div>
      </section>
    </div>
  )
}
