import type { ReactNode } from 'react'

import { useLinger } from './useLinger.ts'

const CLOSE_MS = 320

interface CollapseProps {
  id: string
  open: boolean
  children: ReactNode
}

export function Collapse({ id, open, children }: CollapseProps) {
  const shown = useLinger(open, CLOSE_MS)

  return (
    <div id={id} className="collapse-panel" data-open={open || undefined} inert={!open}>
      <div className="min-h-0 overflow-hidden">{shown && children}</div>
    </div>
  )
}
