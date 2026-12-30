import { uiText } from '../content/ui.ts'
import { useMotionStore } from '../store/motionStore.ts'
import { OptionSwitch } from './OptionSwitch.tsx'

export function MotionSwitch() {
  const reduced = useMotionStore((store) => store.reduced)
  const setReduced = useMotionStore((store) => store.setReduced)

  return <OptionSwitch label={uiText.common.motion} checked={!reduced} onChange={(enabled) => setReduced(!enabled)} />
}
