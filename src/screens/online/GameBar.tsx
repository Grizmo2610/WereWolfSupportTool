import { useEffect, useState, type RefObject } from 'react'

import { Button } from '../../components/Button.tsx'
import { uiText } from '../../content/ui.ts'
import type { ClientView } from '../../core/online/types.ts'
import { SettingsButton } from '../menu/SettingsButton.tsx'

export function GameBar({ game, serverOffsetMs, heading, onBack, onShowRoles }: {
  game: ClientView
  serverOffsetMs: number
  heading: RefObject<HTMLHeadingElement | null>
  onBack: () => void
  onShowRoles: () => void
}) {
  const { common, online_game: text, online_phases: phases } = uiText
  return (
    <header className="game-bar control-panel">
      <Button tone="secondary" className="grid min-w-12 shrink-0 place-items-center px-0!" aria-label={common.back} title={common.back} onClick={onBack}>
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </Button>
      <div className="game-bar-step">
        <h1 ref={heading} tabIndex={-1} className="truncate font-display text-base font-bold outline-none">
          {phases[game.phase]}{game.round > 0 && ` · ${game.round}`}
        </h1>
        <GameClock deadline={game.deadline} remainingMs={game.pausedFrom?.remainingMs ?? null} serverOffsetMs={serverOffsetMs} />
      </div>
      <Button tone="secondary" className="shrink-0 px-2! text-sm! sm:px-3!" aria-haspopup="dialog" onClick={onShowRoles}>{text.roles_short}</Button>
      <SettingsButton />
    </header>
  )
}

function GameClock({ deadline, remainingMs, serverOffsetMs }: { deadline: number | null; remainingMs: number | null; serverOffsetMs: number }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (deadline === null) return
    const timer = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [deadline])
  if (deadline === null && remainingMs === null) return null
  const seconds = Math.max(0, Math.ceil((deadline === null ? remainingMs ?? 0 : deadline - now - serverOffsetMs) / 1000))
  return <p role="timer" className="font-display text-2xl leading-none font-bold tabular-nums">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</p>
}
