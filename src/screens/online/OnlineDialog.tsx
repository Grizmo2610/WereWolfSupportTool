import { useId, type ReactNode } from 'react'

import { Button } from '../../components/Button.tsx'
import { useDialog } from '../../components/useDialog.ts'
import { uiText } from '../../content/ui.ts'
import { useMenuHistory } from '../menu/useMenuHistory.ts'

export function OnlineDialog({ title, closeLabel = uiText.common.close, onClose, children }: {
  title: string
  closeLabel?: string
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
      <header className="control-panel sticky -top-4 z-10 -mx-4 -mt-4 mb-2 flex px-4 py-3 sm:-top-5 sm:-mx-5 sm:-mt-5 sm:px-5 items-center justify-between gap-2">
        <h2 id={titleId} className="min-w-0 font-display text-xl font-bold wrap-anywhere">{title}</h2>
        <Button tone="secondary" onClick={close}>{closeLabel}</Button>
      </header>
      {children(close)}
    </dialog>
  )
}
