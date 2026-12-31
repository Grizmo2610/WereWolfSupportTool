import { AvatarImage } from '../../components/AvatarPicker.tsx'
import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { MAX_ROOM_PLAYERS } from '../../online/protocol.ts'
import type { OnlineMember } from '../../online/roomStore.ts'

import { focusSection } from './roomLocation.ts'

const SEAT_COLORS = ['text-primary', 'text-warning', 'text-success', 'text-violet', 'text-blue', 'text-neutral']

export function PlayerRoster({ members, canManage, onManage }: {
  members: readonly OnlineMember[]
  canManage: boolean
  onManage: (member: OnlineMember) => void
}) {
  const { online, common } = uiText
  return (
    <section className="online-panel" aria-labelledby="online-players">
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="online-players" tabIndex={-1} className="font-display text-xl font-bold">{online.players}</h2>
        <p className="text-sm text-text-2">{format(online.players_count, {
          count: members.filter((member) => member.seat !== null).length, max: MAX_ROOM_PLAYERS,
        })}</p>
      </header>
      <ol className="online-roster grid gap-2 overflow-y-auto" aria-label={online.players} tabIndex={0}>
        {members.map((member) => {
          const seat = member.seat
          const seatClass = seat === null ? 'text-text-2' : SEAT_COLORS[seat % SEAT_COLORS.length]
          const canAct = canManage && !member.isYou
          const tile = (
            <>
              <span className={`online-avatar ${seatClass}`}><AvatarImage avatar={member.avatar} size={36} /></span>
              <span className="min-w-0">
                <span className="block text-sm text-text-2">
                  {seat === null ? online.spectator : format(common.seat, { seat: seat + 1 })}
                </span>
                <strong className="block text-text wrap-anywhere">{member.name}</strong>
                <span className="flex flex-wrap gap-x-2 text-sm">
                  {member.isYou && <span className="text-text-2">{online.you}</span>}
                  {member.isHost && <span className="font-semibold text-primary">{online.host_badge}</span>}
                  {!member.isOnline && <span className="text-warning">{online.offline}</span>}
                  {member.label && <span className="text-text-2">{online.simulated}</span>}
                </span>
              </span>
            </>
          )
          return (
            <li key={member.id} className="min-w-0">
              {canAct ? (
                <button type="button" className="online-player w-full hover:border-primary"
                  aria-label={format(online.manage_member, { name: member.name })} onClick={() => onManage(member)}>
                  {tile}
                </button>
              ) : <div className="online-player">{tile}</div>}
            </li>
          )
        })}
      </ol>
      <Button className="mt-3 lg:hidden" tone="secondary" onClick={() => focusSection('online-chat')}>{online.go_to_chat}</Button>
    </section>
  )
}
