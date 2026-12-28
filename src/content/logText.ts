import log from '../../content/log.yaml'
import type { LogLine, LogSection } from '../core/log.ts'
import type { SeerResult } from '../core/night.ts'
import type { TurnId } from '../core/types.ts'
import { format } from './format.ts'
import { getRoleText } from './roles.ts'
import type { LOG_SCHEMA, TextOf } from './schema.ts'
import { uiText } from './ui.ts'

const { sections, lines, causes } = log as TextOf<typeof LOG_SCHEMA>

const TARGET_LINES: Partial<Record<TurnId, string>> = {
  wolf_pack: lines.target_wolf_pack,
  guard: lines.target_guard,
  seer: lines.target_seer,
}

export function getTurnName(turn: TurnId): string {
  return turn === 'wolf_pack' ? uiText.night.wolf_pack : getRoleText(turn).name
}

export function getSeerResultText(result: SeerResult): string {
  return uiText.night[`result_${result}`]
}

export function getSectionTitle(section: LogSection): string {
  return format(sections[section.phase], { round: section.round })
}

export function getLogText(line: LogLine): string {
  switch (line.kind) {
    case 'start_night':
    case 'resolve_night':
      return format(lines[line.kind], { round: line.round })
    case 'assign':
      return format(lines.assign, { role: getRoleText(line.roleId).name, names: line.names.join(', ') })
    case 'target': {
      const template = TARGET_LINES[line.turn] ?? lines.target
      const result = line.result ? getSeerResultText(line.result) : ''
      return format(template, { role: getTurnName(line.turn), name: line.name, result })
    }
    case 'hidden_target':
      return format(lines.hidden_target, { role: getTurnName(line.turn) })
    case 'witch':
      return [
        line.saved && format(lines.witch_save, { name: line.saved }),
        line.poisoned && format(lines.witch_poison, { name: line.poisoned }),
      ].filter(Boolean).join('. ')
    case 'skip':
      return format(lines.skip, { role: getTurnName(line.turn) })
    case 'deaths':
      return getDeathsText(line.deaths)
    case 'lynch':
      return line.name === undefined ? lines.lynch_nobody : format(lines.lynch, { name: line.name })
    case 'winner':
      return format(lines.winner, { winner: uiText.end[line.winner] })
    default:
      return lines[line.kind]
  }
}

function getDeathsText(deaths: Extract<LogLine, { kind: 'deaths' }>['deaths']): string {
  if (deaths.length === 0) return lines.nobody_died
  const list = deaths.map(({ name, cause }) => format(lines.death, { name, cause: causes[cause] })).join(', ')
  return format(lines.deaths, { deaths: list })
}
