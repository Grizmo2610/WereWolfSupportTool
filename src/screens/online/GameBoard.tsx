import { AvatarImage } from '../../components/AvatarPicker.tsx'
import { getRoleArt } from '../../content/roleArt.ts'
import { getRoleText } from '../../content/roles.ts'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import type { ClientView, LockReason, PlayerView } from '../../core/online/types.ts'
import type { OnlineRoom } from '../../online/roomStore.ts'
import type { Turn } from './turns.ts'

export interface TileMark {
  label: string
  isOwn: boolean
}

// already told by another note on the tile
const SHOWN_LOCKS: ReadonlySet<LockReason> = new Set(['dead', 'self', 'wolf_teammate'])

export function GameBoard({ room, game, turn, marks, disabled, name, onPick }: {
  room: OnlineRoom
  game: ClientView
  turn: Turn | undefined
  marks: ReadonlyMap<string, readonly TileMark[]>
  disabled: boolean
  name: (id: string) => string
  onPick: (id: string) => void
}) {
  const { online, online_game: text, online_locks: locks } = uiText
  return (
    <ul className="game-board" data-size={getSize(game.players.length)} aria-label={online.players}>
      {game.players.map((player) => {
        const finalRole = game.end?.roles.find(({ playerId }) => playerId === player.id)
        const roleId = finalRole?.roleId ?? player.card?.roleId
        const art = roleId && getRoleArt(roleId)
        const member = room.members.find(({ id }) => id === player.id)
        const slot = turn?.slots.find(({ playerId }) => playerId === player.id)
        const isSelected = turn?.selected.includes(player.id) ?? false
        // by day a neighbour may look at the screen, so the pack is marked only at night
        const isPack = game.phase === 'night' && game.pack?.memberIds.includes(player.id) && player.id !== room.youId
        const notes = [
          ...(player.id === room.youId ? [online.you] : []),
          ...(member?.isHost && !member.isYou ? [online.host_badge] : []),
          ...listNotes(player, member?.isOnline ?? false),
        ]
        const tile = (
          <>
            <span className="game-tile-face">
              {art ? <img src={art} alt="" width={48} height={48} draggable={false} className="object-contain" />
                : member && <AvatarImage avatar={member.avatar} size={48} />}
              <span className="game-tile-seat">{isSelected ? '\u2713' : player.seat + 1}</span>
            </span>
            <strong className="game-tile-name">{name(player.id)}</strong>
            {roleId && <span className="text-sm font-semibold text-brass">{getRoleText(roleId).name}</span>}
            {finalRole?.previousRoles.length ? (
              <span className="text-xs text-text-2">
                {format(text.previous_roles, { roles: finalRole.previousRoles.map((id) => getRoleText(id).name).join(' → ') })}
              </span>
            ) : null}
            {isPack && <span className="text-xs font-semibold text-wolf">{text.same_pack}</span>}
            {notes.length > 0 && <span className="text-xs text-text-2">{notes.join(' · ')}</span>}
            {slot?.lock && !SHOWN_LOCKS.has(slot.lock) && <span className="text-xs text-text-2">{locks[slot.lock]}</span>}
            {marks.get(player.id)?.map(({ label, isOwn }) => (
              <span key={label} className={`game-tile-mark ${isOwn ? 'bg-brass text-night' : 'bg-surface-2 text-text'}`}>{label}</span>
            ))}
          </>
        )
        return (
          <li key={player.id} className="min-w-0" data-dead={player.dead}>
            {slot ? (
              <button type="button" className="game-tile" aria-pressed={isSelected} disabled={disabled || slot.lock !== undefined}
                onClick={() => onPick(player.id)}>
                {tile}
              </button>
            ) : <div className="game-tile">{tile}</div>}
          </li>
        )
      })}
    </ul>
  )
}

function listNotes(player: PlayerView, isOnline: boolean): string[] {
  const { online, online_game: text } = uiText
  return [
    ...(player.dead ? [text.dead] : isOnline ? [] : [online.offline]),
    ...(player.muted ? [text.muted] : []),
    ...(player.voteless ? [text.voteless] : []),
  ]
}

function getSize(count: number): 'small' | 'medium' | 'large' {
  if (count <= 8) return 'small'
  return count <= 15 ? 'medium' : 'large'
}
