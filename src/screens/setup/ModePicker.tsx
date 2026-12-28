import { uiText } from '../../content/ui.ts'
import type { GameMode } from '../../core/types.ts'
import type { GameDraft } from './useGameDraft.ts'

export function ModePicker({ draft }: { draft: GameDraft }) {
  const { setup } = uiText
  const modes: { id: GameMode; name: string; hint: string }[] = [
    { id: 'no-card', name: setup.mode_no_card, hint: setup.mode_no_card_hint },
    { id: 'with-card', name: setup.mode_with_card, hint: setup.mode_with_card_hint },
  ]

  return (
    <fieldset className="mb-8">
      <legend className="mb-3 text-lg font-bold">{setup.mode_heading}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {modes.map(({ id, name, hint }) => (
          <label key={id} className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-line bg-surface-2 p-4 has-checked:border-primary has-focus-visible:outline-2 has-focus-visible:outline-primary">
            <input
              type="radio"
              name="mode"
              checked={draft.mode === id}
              onChange={() => draft.setMode(id)}
              className="mt-0.5 size-5 shrink-0 accent-primary [color-scheme:dark]"
            />
            <span>
              <span className="block font-semibold">{name}</span>
              <span className="mt-1 block text-sm text-text-2">{hint}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
