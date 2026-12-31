import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import type { CloseReason } from '../../online/protocol.ts'
import { useRoomStore, type OnlineError as ErrorCode } from '../../online/roomStore.ts'

type RoomError = { code: ErrorCode | CloseReason; retryAfterMs?: number }

export function OnlineError({ fallback }: { fallback?: RoomError }) {
  const error = useRoomStore((store) => store.error)
  const issue = fallback ?? error
  const messages = uiText.online_errors
  return (
    <div role="alert" aria-atomic="true">
      {issue && (
        <p className="rounded-xl border border-warning/40 bg-surface-2 px-3 py-2 text-sm text-warning">
          {Object.hasOwn(messages, issue.code) ? messages[issue.code] : messages.unknown}
          {issue.retryAfterMs ? ' ' + format(uiText.online.retry_after, { seconds: Math.ceil(issue.retryAfterMs / 1000) }) : ''}
        </p>
      )}
    </div>
  )
}
