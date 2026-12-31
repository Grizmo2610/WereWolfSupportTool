import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import { inviteUrl } from './roomLocation.ts'

export function RoomInvite({ code }: { code: string }) {
  const { online } = uiText
  const link = inviteUrl(code)
  const [notice, setNotice] = useState('')
  const [manualCopy, setManualCopy] = useState('')

  async function copy(value: string, feedback: string) {
    try {
      await navigator.clipboard.writeText(value)
      setManualCopy('')
      setNotice(feedback)
    } catch {
      setManualCopy(value)
      setNotice(online.copy_failed)
    }
  }

  async function share() {
    try {
      await navigator.share({ title: online.lobby, url: link })
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setNotice(online.share_failed)
    }
  }

  return (
    <section aria-label={online.room_code} className="online-panel mb-3">
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <div>
          <p className="text-sm text-text-2">{online.room_code}</p>
          <p className="font-display text-4xl font-extrabold tracking-[0.14em] text-primary" translate="no">{code}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button tone="secondary" onClick={() => void copy(code, online.copied_code)}>{online.copy_code}</Button>
          <Button tone="secondary" onClick={() => void copy(link, online.copied_link)}>{online.copy_link}</Button>
          {typeof navigator.share === 'function' && <Button tone="secondary" onClick={() => void share()}>{online.share}</Button>}
        </div>
      </div>
      <p role="status" className={notice ? 'mt-2 text-sm text-text-2' : 'sr-only'}>{notice}</p>
      {manualCopy && (
        <input className="online-input mt-2 w-full" aria-label={manualCopy === code ? online.room_code : online.copy_link} readOnly value={manualCopy}
          onFocus={(event) => event.currentTarget.select()} />
      )}
    </section>
  )
}
