import { create } from 'zustand'

import { platform } from '#platform'

import type { GameState } from '../core/types.ts'
import { useGameStore } from './gameStore.ts'

const MS_PER_SECOND = 1000
const EXPIRY_VIBRATION_MS = 300

type Timer =
  | { status: 'idle' | 'paused' | 'ended' | 'expired'; remaining: number }
  | { status: 'running'; remaining: number; deadline: number }

interface TimerStore {
  key: string
  timer: Timer | null
}

// lives outside the day screen, so it keeps counting while the phone shows something else
export const useTimerStore = create<TimerStore>()(() => ({ key: '', timer: null }))

let timeout: number | undefined

export function runTimer(key: string, remaining: number) {
  useTimerStore.setState({ key, timer: { status: 'running', remaining, deadline: Date.now() + remaining } })
  tick()
}

export function stopTimer(status: 'paused' | 'ended') {
  tick()
  const { timer } = useTimerStore.getState()
  if (timer?.status !== 'running' && timer?.status !== 'paused') return
  window.clearTimeout(timeout)
  useTimerStore.setState({ timer: { status, remaining: timer.remaining } })
}

function tick() {
  window.clearTimeout(timeout)
  const { timer } = useTimerStore.getState()
  if (timer?.status !== 'running') return
  const remaining = Math.max(0, timer.deadline - Date.now())
  if (remaining === 0) {
    useTimerStore.setState({ timer: { status: 'expired', remaining } })
    if (isDiscussing(useGameStore.getState().state)) platform.vibrate(EXPIRY_VIBRATION_MS)
    return
  }
  useTimerStore.setState({ timer: { ...timer, remaining } })
  timeout = window.setTimeout(tick, remaining % MS_PER_SECOND || MS_PER_SECOND)
}

function isDiscussing(state: GameState | null): boolean {
  return state?.status === 'active' && state.day?.step === 'discuss'
}

document.addEventListener('visibilitychange', tick)

// undoing the start of the discussion throws its timer away
useGameStore.subscribe((now, before) => {
  if (!isDiscussing(before.state) || now.state?.day?.step !== 'announce') return
  window.clearTimeout(timeout)
  useTimerStore.setState({ key: '', timer: null })
})
