import { useId, useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { Collapse } from '../../components/Collapse.tsx'
import { uiText } from '../../content/ui.ts'
import { PlayersBoard } from './PlayersBoard.tsx'

export function PlayersPanel() {
  const [open, setOpen] = useState(false)
  // a new board for each opening, so no card is left face up
  const [opening, setOpening] = useState(0)
  const boardId = useId()

  return (
    <>
      <Button
        tone="secondary"
        className="flex w-full items-center justify-between"
        aria-expanded={open}
        aria-controls={boardId}
        onClick={() => {
          setOpen(!open)
          if (!open) setOpening(opening + 1)
        }}
      >
        {uiText.host.players}
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`size-5 transition-[rotate] duration-300 ease-out ${open ? 'rotate-180' : ''}`}>
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Button>
      <Collapse id={boardId} open={open}><div className="pt-4"><PlayersBoard key={opening} /></div></Collapse>
    </>
  )
}
