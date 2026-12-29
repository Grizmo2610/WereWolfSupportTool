interface OptionSwitchProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export function OptionSwitch({ label, checked, onChange }: OptionSwitchProps) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-elevated px-4 py-3">
      <span>{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-7 w-12 shrink-0 rounded-full border border-line-strong bg-surface-2
          after:absolute after:top-[3px] after:left-[3px] after:size-5 after:rounded-full after:bg-text-2
          peer-checked:border-primary peer-checked:bg-primary peer-checked:after:translate-x-5 peer-checked:after:bg-surface
          peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-primary"
      />
    </label>
  )
}
