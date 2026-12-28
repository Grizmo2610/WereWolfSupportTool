import { getLogText } from '../content/logText.ts'
import type { LogLine } from '../core/log.ts'

export function LogLines({ lines }: { lines: readonly LogLine[] }) {
  return (
    <ul className="space-y-2 text-base">
      {lines.map((line, index) => {
        const text = getLogText(line)
        const result = text.startsWith('=>')
        return (
          <li key={index} className={`rounded-lg px-3 py-2 wrap-anywhere ${result ? 'border-s-4 border-primary bg-primary/10 font-semibold text-text' : 'border-s-4 border-line text-text-2'}`}>
            {text}
          </li>
        )
      })}
    </ul>
  )
}
