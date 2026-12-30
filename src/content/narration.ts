import type { NightTurn } from '../core/types.ts'
import { format } from './format.ts'
import { getRoleText } from './roles.ts'
import { uiText } from './ui.ts'

export function getNarration(turn: NightTurn): { wake?: string; sleep?: string } {
  const [roleId] = turn.roles
  // read aloud, so it must not change on the night after the wolf cub dies
  if (turn.id === 'wolf_pack') return getRoleText('werewolf')
  if (roleId === undefined) return {}
  const text = getRoleText(roleId)
  if (turn.kind === 'assign') {
    const { assign_wake, assign_sleep } = uiText.night
    return { wake: format(assign_wake, { role: text.name }), sleep: format(assign_sleep, { role: text.name }) }
  }
  if (turn.kind === 'meet') return { wake: text.wake_first ?? text.wake, sleep: text.sleep_first ?? text.sleep }
  return text
}
