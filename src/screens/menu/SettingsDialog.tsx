import { useId } from 'react'

import { Button } from '../../components/Button.tsx'
import { useDialog } from '../../components/useDialog.ts'
import { uiText } from '../../content/ui.ts'
import { SettingsFields } from './SettingsFields.tsx'
import { useMenuHistory } from './useMenuHistory.ts'

export function SettingsDialog({ onClose, keepHistory = false }: { onClose: () => void; keepHistory?: boolean }) {
  const dialog = useDialog()
  const titleId = useId()
  const close = useMenuHistory(onClose, undefined, !keepHistory)

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-surface text-text"
      onCancel={(event) => {
        event.preventDefault()
        event.stopPropagation()
        close()
      }}
    >
      <div className="flex h-full flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-5">
          <div className="mx-auto max-w-2xl">
            <h1 id={titleId} className="mb-5 font-display text-3xl font-extrabold">{uiText.menu.settings}</h1>
            <SettingsFields />
          </div>
        </div>
        <footer className="border-t border-line px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Button tone="secondary" className="mx-auto block w-full max-w-2xl" onClick={close}>{uiText.common.close}</Button>
        </footer>
      </div>
    </dialog>
  )
}
