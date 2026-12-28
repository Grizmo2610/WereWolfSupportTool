import { getLogText } from '../content/logText.ts'
import type { LogLine } from '../core/log.ts'

export function LogLines({ lines }: { lines: readonly LogLine[] }) {
  return (
    <ul className="space-y-1.5 text-base">
      {lines.map((line, index) => <li key={index}>{getLogText(line)}</li>)}
    </ul>
  )
}
