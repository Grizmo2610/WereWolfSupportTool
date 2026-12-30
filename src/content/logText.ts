import log from '../../content/log.yaml'
import type { LogLine, LogSection } from '../core/log.ts'
import type { TurnResult } from '../core/night.ts'
import type { TurnId } from '../core/types.ts'
import { format } from './format.ts'
import { getRoleText } from './roles.ts'
import type { LOG_SCHEMA, TextOf } from './schema.ts'
import { uiText } from './ui.ts'

const { sections, lines, causes } = log as TextOf<typeof LOG_SCHEMA>

const TARGET_LINES: Partial<Record<TurnId, string>> = {
  wolf_pack: lines.target_wolf_pack,
  guard: lines.target_guard,
}

export function getTurnName(turn: TurnId): string {
  return turn === 'wolf_pack' ? uiText.night.wolf_pack : getRoleText(turn).name
}

export function getResultText(result: TurnResult): string | undefined {
  const { night } = uiText
  switch (result.kind) {
    case 'side':
      return night[`result_${result.side}`]
    case 'role':
      return getRoleText(result.roleId).name
    case 'same_side':
      return result.same ? night.same_side : night.other_side
    case 'has_wolf':
      return result.found ? night.has_wolf : night.no_wolf
    case 'wolf_name':
      return undefined
  }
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
      const result = line.result && getResultText(line.result)
      const [first, ...rest] = line.names
      if (line.convert && first !== undefined && rest.length > 0) {
        return [
          format(lines.target_convert, { name: first }),
          format(lines.target_wolf_pack, { name: rest.join(', ') }),
        ].join('. ')
      }
      const name = line.names.join(', ') || uiText.night.no_wolf_left
      const template = line.convert ? lines.target_convert : result ? lines.target_result : TARGET_LINES[line.turn] ?? lines.target
      return format(template, { role: getTurnName(line.turn), name, result: result ?? '' })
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
      return getLynchText(line)
    case 'role_change':
      return format(lines.role_change, { name: line.name, role: getRoleText(line.roleId).name })
    case 'winner':
      return format(lines.winner, { winner: uiText.end[line.winner] })
    default:
      return lines[line.kind]
  }
}

function getLynchText({ name, spared, followers }: Extract<LogLine, { kind: 'lynch' }>): string {
  if (name === undefined) return lines.lynch_nobody
  if (spared) return format(lines.lynch_spared, { name })
  return followers.length > 0 ? format(lines.lynch_followers, { name, followers: followers.join(', ') }) : format(lines.lynch, { name })
}

function getDeathsText(deaths: Extract<LogLine, { kind: 'deaths' }>['deaths']): string {
  if (deaths.length === 0) return lines.nobody_died
  const list = deaths.map(({ name, cause }) => format(lines.death, { name, cause: causes[cause] })).join(', ')
  return format(lines.deaths, { deaths: list })
}
