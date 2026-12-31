import { useMemo, useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import type { ClientView } from '../../core/online/types.ts'
import { ROLE_IDS } from '../../core/roles/roleIds.ts'
import type { ChannelId } from '../../online/protocol.ts'
import { useRoomStore } from '../../online/roomStore.ts'
import { RoomChat } from './RoomChat.tsx'

type LineCounts = Partial<Record<ChannelId, number>>

export function GameChat({ youId, game, connected, name, isOpen, onToggle }: {
  youId: string; game: ClientView; connected: boolean; name: (id: string) => string; isOpen: boolean; onToggle: () => void
}) {
  const { online_game: text } = uiText
  const lines = useRoomStore((store) => store.lines)
  const counts = useMemo(() => {
    const next: LineCounts = {}
    for (const { channel } of lines) next[channel] = (next[channel] ?? 0) + 1
    return next
  }, [lines])
  const [selected, setSelected] = useState<ChannelId>('public')
  const [seen, setSeen] = useState<LineCounts>(counts)
  const channel = game.readable.includes(selected) ? selected : 'public'

  function channelName(id: ChannelId): string {
    if (id === 'public') return text.channel_public
    if (id === 'pack') return text.channel_pack
    if (id === 'dead') return text.channel_dead
    if (id.startsWith('role:')) return getRoleText(ROLE_IDS.find((role) => role === id.slice(5)) ?? 'villager').name
    return id === 'private:' + youId ? text.channel_private : name(id.slice(8))
  }

  function select(id: ChannelId) {
    setSeen((current) => ({ ...current, [channel]: isOpen ? counts[channel] : current[channel], [id]: counts[id] }))
    setSelected(id)
    if (!isOpen) onToggle()
  }

  function toggle() {
    setSeen((current) => ({ ...current, [channel]: counts[channel] }))
    onToggle()
  }

  return (
    <section className="game-chat online-panel" aria-label={text.chat}>
      <div className="flex items-center gap-2">
        <nav className="game-channels" aria-label={text.channels}>
          {game.readable.map((id) => {
            const isCurrent = id === channel
            const isUnread = (!isCurrent || !isOpen) && (counts[id] ?? 0) > (seen[id] ?? 0)
            return (
              <Button key={id} tone={isCurrent ? 'primary' : 'secondary'} className="relative shrink-0 px-3! py-2! text-sm!" aria-pressed={isCurrent}
                aria-label={isUnread ? format(text.unread_channel, { channel: channelName(id) }) : undefined} onClick={() => select(id)}>
                {channelName(id)}
                {isUnread && <span aria-hidden="true" className="absolute top-1 right-1 size-2.5 rounded-full bg-danger" />}
              </Button>
            )
          })}
        </nav>
        <Button tone="secondary" className="game-chat-toggle grid min-w-12 shrink-0 place-items-center px-0!" aria-expanded={isOpen}
          aria-label={isOpen ? text.close_chat : text.open_chat} title={isOpen ? text.close_chat : text.open_chat} onClick={toggle}>
          <svg viewBox="0 0 24 24" className={`size-6 ${isOpen ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 9l7 7 7-7" />
          </svg>
        </Button>
      </div>
      <div className="game-chat-body">
        <RoomChat key={channel} youId={youId} connected={connected} channel={channel} title={format(text.channel_title, { channel: channelName(channel) })}
          writable={game.writable.includes(channel)} compact />
      </div>
    </section>
  )
}
