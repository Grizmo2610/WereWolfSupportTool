import { runTimer, stopTimer, useTimerStore } from '../../store/timerStore.ts'

const MS_PER_SECOND = 1000

export function useDiscussionTimer(key: string, seconds: number) {
  const saved = useTimerStore((store) => (store.key === key ? store.timer : null))
  const { status, remaining } = saved ?? { status: 'idle' as const, remaining: seconds * MS_PER_SECOND }
  return { status, remainingSeconds: Math.ceil(remaining / MS_PER_SECOND), run: () => runTimer(key, remaining), stop: stopTimer }
}
