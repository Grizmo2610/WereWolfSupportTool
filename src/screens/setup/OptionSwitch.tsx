import { uiText } from '../../content/ui.ts'
import type { RuleOptionId } from '../../core/options.ts'
import type { GameDraft } from './useGameDraft.ts'

export function OptionSwitch({ id, draft }: { id: RuleOptionId; draft: GameDraft }) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-elevated px-4 py-3">
      <span>{uiText.rules[id]}</span>
      <input
        type="checkbox"
        role="switch"
        checked={draft.options[id]}
        onChange={() => draft.toggleOption(id)}
        className="size-6 shrink-0 accent-primary [color-scheme:dark]"
      />
    </label>
  )
}
