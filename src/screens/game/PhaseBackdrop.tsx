import { useState, type AnimationEvent } from 'react'

import { VillageScene } from '../../components/VillageScene.tsx'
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
      <div aria-hidden="true" className="phase-backdrop pointer-events-none fixed inset-0 -z-20 isolate bg-night" data-phase={phase}>
        <VillageScene tone="phase" />
        <div className="phase-night absolute inset-0" />
        <div className="phase-day absolute inset-0" />
        {showAccent && <span key={phase} className="phase-accent" onAnimationEnd={finishAccent} />}
      </div>
      {showWisps && <Wisps />}
    </>
  )
}
