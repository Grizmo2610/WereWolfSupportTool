import { useCallback, useEffect } from 'react'

import { useTimerStore } from '../../store/timerStore.ts'

const MS_PER_SECOND = 1000
const EXPIRY_VIBRATION_MS = 300

export function useDiscussionTimer(key: string, seconds: number) {
  const saved = useTimerStore((store) => (store.key === key ? store.timer : null))
  const save = useTimerStore((store) => store.setTimer)
  const timer = saved ?? { status: 'idle' as const, remaining: seconds * MS_PER_SECOND }
  const setTimer = useCallback((next: Parameters<typeof save>[1]) => save(key, next), [save, key])
  const expire = useCallback(() => {
    setTimer({ status: 'expired', remaining: 0 })
    navigator.vibrate?.(EXPIRY_VIBRATION_MS)
  }, [setTimer])
  const deadline = timer.status === 'running' ? timer.deadline : null

  useEffect(() => {
    if (deadline === null) return
    const end = deadline
    let timeout: number
    let expired = false

    function tick() {
      window.clearTimeout(timeout)
      if (expired) return
      const remaining = Math.max(0, end - Date.now())
      if (remaining === 0) {
        expired = true
        expire()
        return
      }
      setTimer({ status: 'running', deadline: end, remaining })
      timeout = window.setTimeout(tick, remaining % MS_PER_SECOND || MS_PER_SECOND)
    }

    timeout = window.setTimeout(tick, Math.max(0, (end - Date.now()) % MS_PER_SECOND))
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [deadline, setTimer, expire])

  function run() {
    setTimer({ status: 'running', remaining: timer.remaining, deadline: Date.now() + timer.remaining })
  }

  function stop(status: 'paused' | 'ended') {
    const remaining = deadline === null ? timer.remaining : Math.max(0, deadline - Date.now())
    if (remaining === 0) expire()
    else setTimer({ status, remaining })
  }

  return { status: timer.status, remainingSeconds: Math.ceil(timer.remaining / MS_PER_SECOND), run, stop }
}
