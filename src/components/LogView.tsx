import { getSectionTitle } from '../content/logText.ts'
import { buildLog } from '../core/log.ts'
import type { Game } from '../core/types.ts'
import { LogLines } from './LogLines.tsx'

export function LogView({ game }: { game: Game }) {
  return (
    <div className="space-y-5">
      {buildLog(game).map((section) => (
        <section key={`${section.phase}-${section.round}`}>
          <h3 className="mb-2 text-lg font-bold">{getSectionTitle(section)}</h3>
          <LogLines lines={section.lines} />
        </section>
      ))}
    </div>
  )
}
