import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import { useDiscussionTimer } from './useDiscussionTimer.ts'

const SECONDS_PER_MINUTE = 60
const WARNING_SECONDS = 30

export function DiscussionTimer({ id, seconds }: { id: string; seconds: number }) {
  const { timer } = uiText
  const { status, remainingSeconds, run, stop } = useDiscussionTimer(id, seconds)
  const minutes = Math.floor(remainingSeconds / SECONDS_PER_MINUTE)
  const rest = String(remainingSeconds % SECONDS_PER_MINUTE).padStart(2, '0')
  const canStop = status === 'running' || status === 'paused'
  const warning = (canStop && remainingSeconds <= WARNING_SECONDS) || status === 'expired'

  return (
    <div className="rounded-2xl border border-line bg-surface-2 p-4 sm:p-6">
      <p role="timer" className={`text-center font-display text-6xl font-extrabold tabular-nums sm:text-7xl ${warning ? 'text-warning' : 'text-text'}`}>
        {minutes}:{rest}
      </p>
      {status === 'idle' && <Button className="mt-4 w-full" onClick={run}>{timer.start}</Button>}
      {canStop && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button tone="secondary" className="px-2!" onClick={status === 'running' ? () => stop('paused') : run}>
            {status === 'running' ? timer.pause : timer.resume}
          </Button>
          <Button tone="secondary" className="px-2!" onClick={() => stop('ended')}>{timer.finish}</Button>
        </div>
      )}
      <div role="status" className="text-center text-base font-semibold">
        {status === 'expired' && <p className="mt-3 text-warning">{timer.expired}</p>}
        {status === 'ended' && <p className="mt-3 text-text-2">{timer.ended}</p>}
      </div>
    </div>
  )
}
