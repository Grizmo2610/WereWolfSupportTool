import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { GearIcon } from '../../components/GearIcon.tsx'
import { uiText } from '../../content/ui.ts'
import { SettingsDialog } from './SettingsDialog.tsx'

// keepHistory: for screens that guard the browser history themselves
// opens over the current screen, which stays mounted with everything typed or picked in it
export function SettingsButton({ className = '', keepHistory }: { className?: string; keepHistory?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button tone="secondary" className={`grid min-w-12 shrink-0 place-items-center px-0! ${className}`}
        aria-label={uiText.menu.settings} title={uiText.menu.settings} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <GearIcon />
      </Button>
      {open && <SettingsDialog keepHistory={keepHistory} onClose={() => setOpen(false)} />}
    </>
  )
}
