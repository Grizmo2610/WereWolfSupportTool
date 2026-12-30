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
  guard: lines.target_guard,
  stand_in: lines.target_stand_in,
  silver_wolf: lines.target_silver_wolf,
  aura_seer: lines.target_aura_seer,
  arsonist: lines.target_arsonist,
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
    case 'aura':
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
    case 'target':
      return getTargetText(line)
    case 'side_choice':
      return lines[`side_choice_${line.side}`]
    case 'burn':
      return format(lines.burn, { names: line.names.join(', ') })
    case 'tame':
      return line.name === undefined
        ? format(lines.tame_none, { side: uiText.night[`side_${line.direction}`] })
        : format(lines.tame, { side: uiText.night[`side_${line.direction}`], name: line.name })
    case 'hidden_target':
      return format(lines.hidden_target, { role: getTurnName(line.turn) })
    case 'witch':
      return [
        line.saved && format(lines.witch_save, { name: line.saved }),
        line.poisoned && format(lines.witch_poison, { name: line.poisoned }),
      ].filter(Boolean).join('. ')
    case 'skip':
      if (line.turn === 'silver_wolf') return lines.skip_silver_wolf
      return line.turn === 'stand_in' ? lines.skip_stand_in : format(lines.skip, { role: getTurnName(line.turn) })
    case 'deaths':
      return getDeathsText(line.deaths)
    case 'lynch':
      return getLynchText(line)
    case 'spirit_reveal':
      return format(lines.spirit_reveal, { name: line.name })
    case 'spirit_ask':
      return format(lines.spirit_ask, { name: line.name, answer: line.answer ? uiText.spirit.yes : uiText.spirit.no })
    case 'ghost_clue':
      return format(lines.ghost_clue, { clue: line.clue })
    case 'ghost_death':
      return format(lines.ghost_death, { name: line.name })
    case 'shot':
      return getShotText(line)
    case 'relic':
      return line.skipped || line.name === undefined || line.roleId === undefined
        ? lines.relic_skip
        : format(lines.relic_take, { name: line.name, role: getRoleText(line.roleId).name })
    case 'role_change':
      return format(lines.role_change, { name: line.name, role: getRoleText(line.roleId).name })
    case 'winner':
      return format(lines.winner, { winner: uiText.end[line.winner] })
    default:
      return lines[line.kind]
  }
}

function getTargetText({ turn, names, convert, extra, result }: Extract<LogLine, { kind: 'target' }>): string {
  const [first, ...rest] = names
  const name = names.join(', ') || (turn === 'aura_seer' ? uiText.night.aura_none_short : uiText.night.no_wolf_left)
  if (turn === 'wolf_pack') {
    const biteNames = convert ? rest : names
    return [
      convert && first !== undefined && format(lines.target_convert, { name: first }),
      (!convert || biteNames.length > 0) && format(lines.target_wolf_pack, { name: biteNames.join(', ') || name }),
      extra !== undefined && format(lines.target_extra_bite, { name: extra }),
    ].filter(Boolean).join('. ')
  }
  const resultText = result && getResultText(result)
  if (turn === 'trail_reader' && result?.kind === 'has_wolf') {
    return format(result.found ? lines.target_trail_found : lines.target_trail_lost, { name })
  }
  const template = resultText ? lines.target_result : TARGET_LINES[turn] ?? lines.target
  return format(template, { role: getTurnName(turn), name, result: resultText ?? '' })
}

function getLynchText({ name, spared, followers, tie, mayor }: Extract<LogLine, { kind: 'lynch' }>): string {
  if (tie) {
    const outcome = name === undefined ? lines.tie_nobody : getLynchText({ kind: 'lynch', name, spared, followers, mayor })
    return format(lines.tie, { outcome })
  }
  if (name === undefined) return lines.lynch_nobody
  if (mayor !== undefined) return format(lines.lynch_pardoned, { name, mayor })
  if (spared) return format(lines.lynch_spared, { name })
  return followers.length > 0 ? format(lines.lynch_followers, { name, followers: followers.join(', ') }) : format(lines.lynch, { name })
}

function getShotText({ shooter, target, hit, followers }: Extract<LogLine, { kind: 'shot' }>): string {
  const shot = format(hit ? lines.shot_hit : lines.shot_miss, { shooter, target })
  if (followers.length === 0) return shot
  return `${shot}. ${format(lines.shot_followers, { followers: followers.join(', ') })}`
}

function getDeathsText(deaths: Extract<LogLine, { kind: 'deaths' }>['deaths']): string {
  if (deaths.length === 0) return lines.nobody_died
  const list = deaths.map(({ name, cause }) => format(lines.death, { name, cause: causes[cause] })).join(', ')
  return format(lines.deaths, { deaths: list })
}
