import { useEffect } from 'react'

import { useGameStore } from '../store/gameStore.ts'
import { useTimerStore } from '../store/timerStore.ts'
import { playDaybreak, playNightfall, playTimeAlmostUp, unlockAudio } from './cues.ts'

const WARNING_MS = 10_000

export function useGameSounds() {
  useEffect(() => {
    window.addEventListener('click', unlockAudio, { capture: true })
    const stopPhaseSounds = useGameStore.subscribe((now, before) => {
      if (now.screen !== 'game' || now.covered || !now.game || !before.game || now.game.handover) return
      if (now.game.id !== before.game.id || now.game.events.length <= before.game.events.length) return
      const phase = now.state?.phase
      if (phase === before.state?.phase) return
      if (phase === 'night') void playNightfall()
      if (phase === 'day') void playDaybreak()
    })
    const stopTimerSound = useTimerStore.subscribe(({ key, timer }, previous) => {
      if (timer?.status !== 'running' || timer.remaining <= 0 || timer.remaining > WARNING_MS) return
      if (key === previous.key && previous.timer && previous.timer.remaining <= WARNING_MS) return

      const { screen, game, state, covered } = useGameStore.getState()
      if (screen !== 'game' || covered || !game || game.handover || state?.status !== 'active') return
      if (state.day?.step === 'discuss' && key === `${game.id}-${state.round}`) void playTimeAlmostUp()
    })
    return () => {
      window.removeEventListener('click', unlockAudio, true)
      stopPhaseSounds()
      stopTimerSound()
    }
  }, [])
}
