import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { CardBack } from '../../components/CardBack.tsx'
import { FlipCard } from '../../components/FlipCard.tsx'
import { format } from '../../content/format.ts'
import { getRoleArt } from '../../content/roleArt.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { isSpiritRevealed } from '../../core/day.ts'
import { isWolf, listHolders, listPlayers } from '../../core/players.ts'
import type { PlayerState } from '../../core/types.ts'
import { usePrivateScreen } from '../../platform/usePrivateScreen.ts'
import { useGame } from '../../store/useGame.ts'

// every card starts face down, so opening the board shows nobody's role
export function PlayersBoard() {
  const { host } = uiText
  const { state } = useGame()
  const [flipped, setFlipped] = useState<ReadonlySet<string>>(() => new Set())
  const players = listPlayers(state)
  const allFlipped = flipped.size === players.length
  usePrivateScreen(true, () => setFlipped(new Set()))

  function flip(id: string) {
    const next = new Set(flipped)
    if (!next.delete(id)) next.add(id)
    setFlipped(next)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-text-2">{host.flip_hint}</p>
      <ol className="grid grid-cols-3 gap-x-3 gap-y-4">
        {players.map((player, index) => {
          const open = flipped.has(player.id)
          return (
            <li key={player.id} className="min-w-0">
              <button
                type="button"
                aria-pressed={open}
                aria-label={format(host.flip_card, { name: player.name })}
                onClick={() => flip(player.id)}
                className="block aspect-[2/3] min-h-44 w-full rounded-xl transition-[scale] duration-150 ease-out active:scale-[0.97] [&_.flip-card-side>div]:h-full"
              >
                <FlipCard open={open} back={<CardBack />} face={<RoleFace player={player} open={open} />} />
              </button>
              <p className={`mt-1.5 text-center text-sm font-semibold wrap-anywhere ${player.life === 'dead' ? 'text-text-2 line-through' : ''}`}>
                <span className="font-normal text-text-2">{index + 1}</span> {player.name}
              </p>
              <PublicNotes player={player} />
            </li>
          )
        })}
      </ol>
      <Button tone="secondary" className="w-full" onClick={() => setFlipped(new Set(allFlipped ? [] : players.map(({ id }) => id)))}>
        {allFlipped ? host.cover_all : host.flip_all}
      </Button>
    </div>
  )
}

function RoleFace({ player, open }: { player: PlayerState; open: boolean }) {
  const { host } = uiText
  const { state } = useGame()
  const art = player.roleId && getRoleArt(player.roleId)
  const secrets = player.life === 'dead' ? [] : [
    state.couples.some((couple) => couple.includes(player.id)) && host.in_couple,
    player.inCult && host.in_cult,
    player.blessed && host.blessed,
    player.warded && host.warded,
    player.doused && host.doused,
    state.pendingTamed === player.id && host.awaiting_taming,
    listHolders(state, ['hoodlum']).some((hoodlum) => hoodlum.life === 'alive' && hoodlum.hoodlumTargets?.includes(player.id)) &&
      host.hoodlum_target,
  ].filter(Boolean)
  const hasPendingWound = player.doomedRound !== undefined && player.doomedRound >= state.round
  let woundNote
  if (open && player.life === 'alive') {
    if (state.pendingConversions.includes(player.id) || (hasPendingWound && player.doomedAs === 'wolf')) {
      if (!isWolf(player)) woundNote = host.awaiting_conversion
    } else if (hasPendingWound) {
      woundNote = host.awaiting_bite_death
    }
  }

  return (
    <span className="flex h-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-card-line bg-card p-1 text-center">
      {art && <img src={art} alt="" className="min-h-0 w-3/4 flex-1 object-contain" />}
      <span className="shrink-0 text-xs leading-tight font-bold wrap-anywhere">{player.roleId ? getRoleText(player.roleId).name : host.unknown_role}</span>
      {secrets.length > 0 && <span className="shrink-0 text-xs leading-tight wrap-anywhere text-neutral">{secrets.join(', ')}</span>}
      {woundNote && <span className="shrink-0 text-sm leading-tight wrap-anywhere text-neutral">{woundNote}</span>}
      {open && player.life === 'alive' && player.rustRound !== undefined && player.rustRound >= state.round && (
        <span className="shrink-0 text-sm leading-tight wrap-anywhere text-neutral">
          {format(host.awaiting_rust_death, { round: player.rustRound })}
        </span>
      )}
    </span>
  )
}

function PublicNotes({ player }: { player: PlayerState }) {
  const { host, day } = uiText
  const { state } = useGame()
  const notes = player.life === 'dead' ? [] : [
    player.life === 'pending' && host.pending,
    state.day?.muted.includes(player.id) && day.muted,
    state.day?.voteless.includes(player.id) && day.voteless,
  ].filter(Boolean)
  return (
    <>
      {player.life === 'dead' && <p className="text-center text-xs text-danger">{host.dead}</p>}
      {notes.length > 0 && <p className="text-center text-xs text-text-2">{notes.join(', ')}</p>}
      {player.roleId === 'mayor' && player.usedAbilities.includes('mayor') && (
        <p className="text-center text-xs text-text-2">{day.mayor_revealed}</p>
      )}
      {player.roleId === 'spirit_caller' && isSpiritRevealed(player) && (
        <p className="text-center text-xs text-text-2">{uiText.spirit.revealed}</p>
      )}
      {player.revealed && <p className="text-center text-xs text-text-2">{day.shot_revealed}</p>}
    </>
  )
}
