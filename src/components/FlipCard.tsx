import type { ReactNode } from 'react'

import { useMotionStore } from '../store/motionStore.ts'
import { useLinger } from './useLinger.ts'

// the face leaves the page as soon as the card has turned back
const TURN_BACK_MS = 280

interface FlipCardProps {
  open: boolean
  back: ReactNode
  face: ReactNode
  faceId?: string
  hideAtOnce?: boolean
}

export function FlipCard({ open, back, face, faceId, hideAtOnce = false }: FlipCardProps) {
  const lingering = useLinger(open, TURN_BACK_MS)
  const reducedMotion = useMotionStore((store) => store.reduced)
  const shown = open || (lingering && !hideAtOnce && !reducedMotion)

  return (
    <div className="flip-card" data-open={open || undefined}>
      <div className="flip-card-side" aria-hidden="true">{back}</div>
      {shown && <div id={faceId} className="flip-card-side flip-card-face" aria-hidden={!open}>{face}</div>}
    </div>
  )
}
