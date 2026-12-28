import { create } from 'zustand'

type Timer =
  | { status: 'idle' | 'paused' | 'ended' | 'expired'; remaining: number }
  | { status: 'running'; remaining: number; deadline: number }

interface TimerStore {
  key: string
  timer: Timer | null
  setTimer: (key: string, timer: Timer) => void
}

// lives outside the day screen, so it keeps counting while the phone shows something else
export const useTimerStore = create<TimerStore>()((set) => ({
  key: '',
  timer: null,
  setTimer: (key, timer) => set({ key, timer }),
}))
