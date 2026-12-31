import { useMemo } from 'react'

import type { ClientView } from '../../core/online/types.ts'
import { useRoomStore } from '../../online/roomStore.ts'
import { gameLineText } from './gameLineText.ts'

const DAY_NEWS = ['dawn', 'silenced', 'two_lynches', 'roles_swapped', 'shot']
const VOTE_NEWS = ['ballots', 'lynched', 'scapegoat_died', 'tie', 'nobody_lynched', 'prince_shown', 'pardoned', 'shot']

// repeats only lines everyone can read in the public channel
export function GameNews({ phase, name }: { phase: ClientView['phase']; name: (id: string) => string }) {
  const lines = useRoomStore((store) => store.lines)
  const kinds = phase === 'dawn' || phase === 'discussion' ? DAY_NEWS : phase === 'vote_result' ? VOTE_NEWS : null
  const news = useMemo(() => {
    if (!kinds) return []
    const events = lines.flatMap((line) => (line.kind === 'game' && line.channel === 'public' ? [{ id: line.id, event: line.event }] : []))
    const start = events.findLastIndex(({ event }) => event.kind === kinds[0])
    return start === -1 ? [] : events.slice(start).filter(({ event }) => kinds.includes(event.kind) && event.kind !== 'ballots')
  }, [lines, kinds])
  if (news.length === 0) return null
  return (
    <ul className="game-news" role="status">
      {news.map(({ id, event }) => <li key={id} className="wrap-anywhere">{gameLineText(event, name)}</li>)}
    </ul>
  )
}
