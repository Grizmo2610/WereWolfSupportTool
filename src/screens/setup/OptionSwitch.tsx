interface OptionSwitchProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  help?: { label: string; onOpen: () => void }
}

export function OptionSwitch({ label, checked, onChange, help }: OptionSwitchProps) {
  return (
    <div className="flex items-center rounded-xl border border-line bg-elevated">
      <label className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 px-4 py-3">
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
      {help && (
        <button
          type="button"
          aria-label={help.label}
          aria-haspopup="dialog"
          onClick={help.onOpen}
          className="mr-1 grid size-12 shrink-0 place-items-center rounded-lg text-text-2 hover:text-primary"
        >
          <span aria-hidden="true" className="grid size-5 place-items-center rounded-full border text-xs font-bold">i</span>
        </button>
      )}
    </div>
  )
}
