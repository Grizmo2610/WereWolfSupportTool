import { useEffectEvent, useId, useLayoutEffect, useRef } from 'react'

import { getCardSide } from '../content/cardSide.ts'
import { getRoleArt } from '../content/roleArt.ts'
import { getRoleNotes, getRoleText, type CardId } from '../content/roles.ts'
import { uiText } from '../content/ui.ts'
import type { RuleOptions } from '../core/options.ts'
import { Button } from './Button.tsx'

const DETAIL_SECTIONS = ['skill', 'when', 'limit', 'win'] as const

interface RoleDetailProps {
  roleIds: readonly CardId[]
  // left out when the card is read outside a game
  options?: RuleOptions
  onClose: () => void
}

export function RoleDetail({ roleIds, options, onClose }: RoleDetailProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const closeOnBlur = useEffectEvent(onClose)

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    const close = () => closeOnBlur()
    const closeIfHidden = () => {
      if (document.hidden) close()
    }
    window.addEventListener('blur', close)
    document.addEventListener('visibilitychange', closeIfHidden)
    return () => {
      window.removeEventListener('blur', close)
      document.removeEventListener('visibilitychange', closeIfHidden)
      element?.close()
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="popup fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-surface text-text"
      onCancel={(event) => {
        event.preventDefault()
        // it may be opened from another dialog, which stays open
        event.stopPropagation()
        onClose()
      }}
    >
      <div className="flex h-full flex-col">
        <h1 id={titleId} className="sr-only">{uiText.player_cards.details}</h1>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] pt-[max(1rem,env(safe-area-inset-top))] pb-5">
          <div className="mx-auto max-w-2xl divide-y divide-line">
            {roleIds.map((roleId, index) => <RoleEntry key={index} roleId={roleId} options={options} />)}
          </div>
        </div>
        <footer className="border-t border-line pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Button tone="secondary" className="mx-auto block w-full max-w-2xl" onClick={onClose}>
            {uiText.common.close}
          </Button>
        </footer>
      </div>
    </dialog>
  )
}

function RoleEntry({ roleId, options }: { roleId: CardId; options?: RuleOptions }) {
  const art = getRoleArt(roleId)
  const side = getCardSide(roleId)
  const text = getRoleText(roleId)
  const notes = options ? getRoleNotes(roleId, options).filter((note) => note.trim()) : []
  const labels = uiText.role_detail

  return (
    <article className="space-y-4 py-5 first:pt-0 last:pb-0">
      <header className="flex items-center gap-4">
        {art && <img src={art} alt="" width={64} height={64} className="size-16 shrink-0 rounded-xl border border-line bg-card p-1.5 object-contain" />}
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-extrabold">{text.name}</h2>
          <p className={`text-sm font-bold ${side.className}`}>{side.label}</p>
        </div>
      </header>
      {DETAIL_SECTIONS.map((section) => text[section]?.trim() && (
        <section key={section}>
          <h3 className="font-semibold">{labels[section]}</h3>
          <p className="mt-1 whitespace-pre-line text-text-2">{text[section]}</p>
        </section>
      ))}
      {notes.length > 0 && (
        <section className="rounded-xl border border-line bg-surface-2 p-3">
          <h3 className="font-semibold">{labels.notes}</h3>
          <ul className="mt-1 space-y-2 text-text-2">
            {notes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        </section>
      )}
    </article>
  )
}
