import { getSectionTitle } from '../content/logText.ts'
import { uiText } from '../content/ui.ts'
import { buildLog } from '../core/log.ts'
import type { Game } from '../core/types.ts'
import { LogLines } from './LogLines.tsx'

export function LogView({ game }: { game: Game }) {
  const sections = buildLog(game).reverse()
  if (sections.length === 0) return <p className="text-text-2">{uiText.host.log_empty}</p>

  return (
    <div className="space-y-2">
      {sections.map((section, index) => (
        <details key={`${section.phase}-${section.round}`} open={index === 0} className="rounded-xl border border-line bg-surface-2">
          <summary className="min-h-12 cursor-pointer rounded-xl px-4 py-3 text-base font-bold hover:bg-elevated">
            <span className={section.phase === 'day' ? 'text-warning' : section.phase === 'night' ? 'text-neutral' : 'text-text'}>
              {getSectionTitle(section)}
            </span>
          </summary>
          <div className="border-t border-line px-2 py-2 sm:px-3">
            <LogLines lines={section.lines} />
          </div>
        </details>
      ))}
    </div>
  )
}
