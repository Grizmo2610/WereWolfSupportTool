import * as m from 'motion/react-m'
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'

import { uiText } from '../content/ui.ts'
import { Button } from './Button.tsx'

interface DrawerProps {
  title: string
  children: ReactNode
  onClose: () => void
  confirm?: ReactNode
  wide?: boolean
}

export function Drawer({ title, children, onClose, confirm, wide }: DrawerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className={`mr-0 ml-auto h-dvh max-h-none w-full max-w-md bg-surface text-text backdrop:bg-night/80 ${wide ? 'lg:max-w-[52rem]' : ''}`}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className="flex h-full flex-col">
        <h2 id={titleId} className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-3 text-xl font-bold">{title}</h2>
        <m.div layoutScroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-2 pb-5 outline-none">{children}</m.div>
        <div className={`grid gap-3 border-t border-line px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] ${confirm ? 'grid-cols-2' : ''}`}>
          <Button tone="secondary" className="w-full" onClick={onClose}>{uiText.common.close}</Button>
          {confirm}
        </div>
      </div>
    </dialog>
  )
}
