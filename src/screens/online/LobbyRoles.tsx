import { GameRoles } from '../../components/GameRoles.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { defaultOnlineDeck } from '../../core/online/defaultDeck.ts'
import { DEFAULT_CHOICE_OPTIONS, DEFAULT_RULE_OPTIONS, type RuleOptions } from '../../core/options.ts'
import { ROLE_IDS } from '../../core/roles/roleIds.ts'
import type { RoleCounts } from '../../core/types.ts'
import { MIN_ROOM_PLAYERS, type RoomSettings } from '../../online/protocol.ts'

export function LobbyRoles({ settings, playerCount }: { settings: RoomSettings; playerCount: number }) {
  const { online_game: text } = uiText
  const chosen = settings.roles as RoleCounts | undefined
  const counts = chosen ?? (playerCount < MIN_ROOM_PLAYERS ? null : defaultOnlineDeck(playerCount))
  if (!counts) return <p>{format(text.roles_waiting, { count: MIN_ROOM_PLAYERS })}</p>
  const options = { ...DEFAULT_RULE_OPTIONS, ...DEFAULT_CHOICE_OPTIONS, ...settings.rules as Partial<RuleOptions> }
  return (
    <>
      {!chosen && <p className="mb-3 text-sm text-text-2">{format(text.roles_default, { count: playerCount })}</p>}
      <GameRoles roleIds={ROLE_IDS.filter((id) => (counts[id] ?? 0) > 0)} counts={counts} options={options} />
    </>
  )
}
