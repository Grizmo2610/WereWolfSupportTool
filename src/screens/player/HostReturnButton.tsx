import { HoldButton } from '../../components/HoldButton.tsx'
import { uiText } from '../../content/ui.ts'
import { useGameStore } from '../../store/gameStore.ts'

export function HostReturnButton() {
  const amend = useGameStore((store) => store.amend)
  return (
    <div className="sticky bottom-2 mt-auto pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <div className="control-panel rounded-2xl border p-2.5">
        <HoldButton label={uiText.handover.host_hold} onHold={() => amend({ handover: undefined })} />
      </div>
    </div>
  )
}
