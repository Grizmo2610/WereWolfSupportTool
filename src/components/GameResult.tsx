import { format } from '../content/format.ts'
import { getRoleArt } from '../content/roleArt.ts'
import { getRoleText } from '../content/roles.ts'
import { uiText } from '../content/ui.ts'
import { listPlayers } from '../core/players.ts'
import type { Game, GameState, Winner } from '../core/types.ts'
import { AlsoWinners } from './AlsoWinners.tsx'
import { LogView } from './LogView.tsx'

const NEUTRAL_STYLE = 'border-neutral bg-neutral/10 text-neutral'
const MAX_VISIBLE_ROLE_CHANGES = 4
const RESULT_STYLES: Record<Winner, string> = {
  couple: NEUTRAL_STYLE,
  twin: NEUTRAL_STYLE,
  fool: NEUTRAL_STYLE,
  solo_killer: NEUTRAL_STYLE,
  cult_leader: NEUTRAL_STYLE,
  lone_wolf: 'border-wolf bg-wolf/10 text-wolf',
  silver_wolf: 'border-wolf bg-wolf/10 text-wolf',
  village: 'border-village bg-village/10 text-village',
  wolf: 'border-wolf bg-wolf/10 text-wolf',
  arsonist: NEUTRAL_STYLE,
  hoodlum: NEUTRAL_STYLE,
  nobody: 'border-line-strong bg-surface-2 text-text',
}

export function GameResult({ game, state }: { game: Game; state: GameState }) {
  const { end, history, host } = uiText
  const winner = state.status === 'finished' ? state.winner : null
  const result = winner ? end[winner] : state.status === 'cancelled' ? end.cancelled : history.finished
  const style = winner ? RESULT_STYLES[winner] : 'border-line-strong bg-surface-2 text-text'

  return (
    <section>
      <h1 className={`mx-auto mb-6 max-w-3xl rounded-2xl border px-4 py-6 text-center font-display text-3xl font-extrabold sm:text-4xl ${style}`}>
        {result}
      </h1>
      {state.status === 'finished' && <div className="mb-6"><AlsoWinners state={state} /></div>}
      <div className="mx-auto max-w-3xl space-y-8">
        <section>
          <h2 className="mb-2 text-xl font-bold">{end.all_roles}</h2>
          <ol className="divide-y divide-line rounded-xl border border-line bg-surface-2 px-3 sm:px-4">
            {listPlayers(state).map((player, index) => {
              const art = player.roleId ? getRoleArt(player.roleId) : undefined
              const role = player.roleId ? getRoleText(player.roleId).name : host.unknown_role
              const previousRoles = player.previousRoles ?? []
              const hiddenChanges = Math.max(0, previousRoles.length - MAX_VISIBLE_ROLE_CHANGES)
              const rolePath = [...previousRoles.slice(-MAX_VISIBLE_ROLE_CHANGES).map((id) => getRoleText(id).name), role].join(' → ')
              const life = player.life === 'alive' ? end.alive : host[player.life]
              const lifeColor = player.life === 'alive' ? 'text-success' : player.life === 'pending' ? 'text-warning' : 'text-danger'

              return (
                <li key={player.id} className="grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-3 py-3">
                  <div className="grid size-12 place-items-center rounded-lg bg-elevated">
                    {art && <img src={art} alt="" width={40} height={40} loading="lazy" className="size-10 object-contain" />}
                  </div>
                  <div className="min-w-0 wrap-anywhere">
                    <p className="font-semibold">{player.name}</p>
                    <p className="text-sm text-text-2">{format(uiText.common.seat, { seat: index + 1 })} · {role}</p>
                    {previousRoles.length > 0 && (
                      <p className="mt-1 text-sm text-text-2">
                        <span className="font-semibold text-text">{end.role_changes}</span>{' '}{rolePath}
                        {hiddenChanges > 0 && <span className="block">{format(end.earlier_role_changes, { count: hiddenChanges })}</span>}
                      </p>
                    )}
                    <p className={`text-sm ${lifeColor}`}>{life}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
        <section>
          <h2 className="mb-3 text-xl font-bold">{host.log}</h2>
          <LogView game={game} />
        </section>
      </div>
    </section>
  )
}
