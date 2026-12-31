import { useId } from 'react'

interface OptionChoiceProps<Value extends string | number> {
  label: string
  value: Value
  choices: readonly { value: Value; label: string; hint?: string }[]
  onChange: (value: Value) => void
}

export function OptionChoice<Value extends string | number>({ label, value, choices, onChange }: OptionChoiceProps<Value>) {
  const name = useId()
  const hint = choices.find((choice) => choice.value === value)?.hint

  return (
    <fieldset className="control-surface min-w-0 rounded-xl border px-4 py-3">
      <legend className="float-left mb-2 w-full">{label}</legend>
      <div className="clear-both flex flex-wrap gap-2">
        {choices.map((choice) => (
          <label key={choice.value} className="min-w-12 flex-auto cursor-pointer">
            <input
              type="radio"
              name={name}
              checked={choice.value === value}
              onChange={() => onChange(choice.value)}
              className="peer sr-only"
            />
            <span
              className="flex min-h-12 items-center justify-center rounded-lg border border-line-strong bg-surface-2 px-3 py-2 text-center text-sm
                peer-checked:border-brass peer-checked:bg-brass peer-checked:font-semibold peer-checked:text-surface
                peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brass"
            >
              {choice.label}
            </span>
          </label>
        ))}
      </div>
      {hint && <p className="mt-2 text-sm text-text-2">{hint}</p>}
    </fieldset>
  )
}
