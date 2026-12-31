import { useId, type ReactNode } from 'react'

import { Button } from '../../components/Button.tsx'
import { useDialog } from '../../components/useDialog.ts'
import { uiText } from '../../content/ui.ts'
import { useMenuHistory } from '../menu/useMenuHistory.ts'

export function OnlineDialog({ title, onClose, children }: {
  title: string
  onClose: () => void
  children: (close: () => void) => ReactNode
}) {
  const dialog = useDialog()
  const titleId = useId()
  const close = useMenuHistory(onClose)

  return (
    <dialog ref={dialog} aria-labelledby={titleId}
      className="online-dialog control-panel fixed inset-0 m-auto max-h-[85dvh] w-[min(37rem,calc(100%-1.5rem))] overflow-auto rounded-2xl border p-4 text-text backdrop:bg-night/80 sm:p-5"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id={titleId} className="min-w-0 font-display text-xl font-bold wrap-anywhere">{title}</h2>
        <Button tone="secondary" onClick={close}>{uiText.common.close}</Button>
      </header>
      {children(close)}
    </dialog>
  )
}
