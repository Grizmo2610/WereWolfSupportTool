import { useState, type AnimationEvent } from 'react'

import { Wisps } from '../../components/Wisps.tsx'
import type { Phase } from '../../core/types.ts'

export function PhaseBackdrop({ phase, showWisps }: { phase: Phase; showWisps: boolean }) {
  const [previousPhase, setPreviousPhase] = useState(phase)
  const [showAccent, setShowAccent] = useState(false)

  if (phase !== previousPhase) {
    setPreviousPhase(phase)
    setShowAccent(phase !== 'setup' && previousPhase !== 'setup')
  }

  function finishAccent(event: AnimationEvent<HTMLSpanElement>) {
    if (event.animationName === 'phase-accent') setShowAccent(false)
  }

  return (
    <>
      <div aria-hidden="true" className="phase-backdrop pointer-events-none absolute inset-0 -z-10 bg-night" data-phase={phase}>
        <div className="phase-day absolute inset-0 bg-day" />
        {showAccent && <span key={phase} className="phase-accent" onAnimationEnd={finishAccent} />}
      </div>
      {showWisps && <Wisps />}
    </>
  )
}
