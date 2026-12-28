import { useEffect, useState } from 'react'

const MS_PER_SECOND = 1000
const EXPIRY_VIBRATION_MS = 300

type TimerState =
  | { status: 'idle' | 'paused' | 'ended' | 'expired'; remaining: number }
  | { status: 'running'; remaining: number; deadline: number }

export function useDiscussionTimer(seconds: number) {
  const [timer, setTimer] = useState<TimerState>({ status: 'idle', remaining: seconds * MS_PER_SECOND })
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
  }, [deadline])

  function expire() {
    setTimer({ status: 'expired', remaining: 0 })
    navigator.vibrate?.(EXPIRY_VIBRATION_MS)
  }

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
