import { HoldButton } from '../../components/HoldButton.tsx'
import { uiText } from '../../content/ui.ts'
import { useGameStore } from '../../store/gameStore.ts'

export function HostReturnButton() {
  const amend = useGameStore((store) => store.amend)
  return (
    <div className="sticky bottom-0 mt-auto bg-surface py-4">
      <HoldButton label={uiText.handover.host_hold} onHold={() => amend({ handover: undefined })} />
    </div>
  )
}
