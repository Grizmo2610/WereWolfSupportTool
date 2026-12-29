import { useId } from 'react'

import { Button } from '../../components/Button.tsx'
import { useDialog } from '../../components/useDialog.ts'
import { uiText } from '../../content/ui.ts'
import type { RoleRuleOptionId } from '../../core/options.ts'

export function OptionHelpDialog({ option, onClose }: { option: RoleRuleOptionId; onClose: () => void }) {
  const dialog = useDialog()
  const titleId = useId()
  const { option_help, option_on, option_off, rules, common } = uiText

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="popup fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[min(30rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-2xl border border-line-strong bg-surface-2 p-5 text-text backdrop:bg-night/80 sm:p-6"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <h2 id={titleId} className="text-xl font-bold">{rules[option]}</h2>
      <dl className="mt-4 grid gap-3">
        <div className="rounded-xl border border-primary/40 bg-primary/5 p-3">
          <dt className="font-bold text-primary">{option_help.on}</dt>
          <dd className="mt-1 text-text-2">{option_on[option]}</dd>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3">
          <dt className="font-bold">{option_help.off}</dt>
          <dd className="mt-1 text-text-2">{option_off[option]}</dd>
        </div>
      </dl>
      <Button tone="secondary" className="mt-4 w-full" onClick={onClose}>{common.close}</Button>
    </dialog>
  )
}
