interface StepperProps {
  value: string
  decreaseLabel: string
  increaseLabel: string
  canDecrease: boolean
  canIncrease: boolean
  onChange: (step: 1 | -1) => void
}

// sized in pixels, so a large system font does not push the buttons off a phone
const BUTTON_CLASS =
  'grid size-[48px] place-items-center rounded-xl border border-line-strong bg-elevated text-2xl font-semibold disabled:border-line disabled:text-text-2/50'

export function Stepper({ value, decreaseLabel, increaseLabel, canDecrease, canIncrease, onChange }: StepperProps) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" className={BUTTON_CLASS} aria-label={decreaseLabel} disabled={!canDecrease} onClick={() => onChange(-1)}>
        &minus;
      </button>
      <output className="min-w-9 text-center text-lg font-bold">{value}</output>
      <button type="button" className={BUTTON_CLASS} aria-label={increaseLabel} disabled={!canIncrease} onClick={() => onChange(1)}>
        +
      </button>
    </div>
  )
}
