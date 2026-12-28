import { useEffect, useRef } from 'react'

import { uiText } from '../content/ui.ts'
import { Button } from './Button.tsx'

interface ConfirmDialogProps {
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ title, message, confirmLabel, danger = false, onConfirm, onCancel }: ConfirmDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="confirm-title"
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border border-line-strong bg-surface-2 p-6 text-text backdrop:bg-night/80"
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
    >
      <h2 id="confirm-title" className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-base text-text-2">{message}</p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button tone="secondary" onClick={onCancel}>{uiText.common.cancel}</Button>
        <Button tone={danger ? 'danger' : 'primary'} onClick={onConfirm}>
          {confirmLabel ?? uiText.common.confirm}
        </Button>
      </div>
    </dialog>
  )
}
