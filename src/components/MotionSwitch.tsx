import { uiText } from '../content/ui.ts'
import { useMotionStore } from '../store/motionStore.ts'

export function MotionSwitch() {
  const reduced = useMotionStore((store) => store.reduced)
  const setReduced = useMotionStore((store) => store.setReduced)

  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-elevated px-4 py-3">
      <span>{uiText.common.motion}</span>
      <input
        type="checkbox"
        role="switch"
        checked={!reduced}
        onChange={() => setReduced(!reduced)}
        className="size-6 shrink-0 accent-primary"
      />
    </label>
  )
}
