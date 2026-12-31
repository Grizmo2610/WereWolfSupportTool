import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from 'react'

import { playNewMessage } from '../../audio/cues.ts'
import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { CHAT_MAX_LENGTH, type ChannelId, type RoomEvent } from '../../online/protocol.ts'
import { useRoomStore } from '../../online/roomStore.ts'
import { OnlineError } from './OnlineError.tsx'
import { gameLineText } from './gameLineText.ts'
import { focusSection } from './roomLocation.ts'
import { useChatKeyboard } from './useChatKeyboard.ts'

const BOTTOM_TOLERANCE_PX = 16
const VISIBLE_PAGE = 100
const timeFormat = new Intl.DateTimeFormat('vi', { hour: '2-digit', minute: '2-digit' })

export function RoomChat({ youId, connected, channel = 'public', writable = true, title, compact = false }: {
  youId: string; connected: boolean; channel?: ChannelId; writable?: boolean; title?: string
  // inside the game screen: no frame, heading or label of its own
  compact?: boolean
}) {
  const { online } = uiText
  const allLines = useRoomStore((store) => store.lines)
  const members = useRoomStore((store) => store.room?.members)
  const lines = useMemo(() => allLines.filter((line) => line.channel === channel), [allLines, channel])
  const name = (id: string) => members?.find((member) => member.id === id)?.name ?? 'Người chơi'
  const history = useRef<HTMLOListElement>(null)
  const composer = useRef<HTMLFormElement>(null)
  const atBottom = useRef(true)
  const anchor = useRef<{ top: number; height: number } | null>(null)
  const [visible, setVisible] = useState(VISIBLE_PAGE)
  const [seenCount, setSeenCount] = useState(lines.length)
  const [readingLatest, setReadingLatest] = useState(true)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const inputId = useId()
  const draftLength = [...draft].length
  useChatKeyboard(composer)

  useLayoutEffect(() => {
    const log = history.current
    if (!log) return
    if (anchor.current) {
      log.scrollTop = log.scrollHeight - anchor.current.height + anchor.current.top
      anchor.current = null
    } else if (atBottom.current) log.scrollTop = log.scrollHeight
  }, [lines, visible])

  // the log changes size with the step, the keyboard and the fold button
  useEffect(() => {
    const log = history.current
    if (!log) return
    const observer = new ResizeObserver(() => {
      if (atBottom.current) log.scrollTop = log.scrollHeight
    })
    observer.observe(log)
    return () => observer.disconnect()
  }, [])

  useEffect(() => useRoomStore.subscribe((current, previous) => {
    const newMessages = current.lines.slice(previous.lines.length)
    if (newMessages.some((line) => line.channel === channel && line.kind === 'chat' && line.author.memberId !== youId)) void playNewMessage()
  }), [channel, youId])

  function updateScroll() {
    const log = history.current
    if (!log) return
    const isAtBottom = log.scrollHeight - log.clientHeight - log.scrollTop <= BOTTOM_TOLERANCE_PX
    atBottom.current = isAtBottom
    setReadingLatest(isAtBottom)
    // Everything present at the moment the reader scrolls away has already been shown.
    setSeenCount((count) => isAtBottom || readingLatest ? lines.length : count)
  }

  function showLatest() {
    const log = history.current
    if (log) log.scrollTop = log.scrollHeight
    atBottom.current = true
    setReadingLatest(true)
    setSeenCount(lines.length)
    log?.focus({ preventScroll: true })
  }

  function showOlder() {
    const log = history.current
    if (log) anchor.current = { top: log.scrollTop, height: log.scrollHeight }
    atBottom.current = false
    setVisible((count) => count + VISIBLE_PAGE)
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = draft.trim()
    if (!message || !connected || !writable || sending) return
    setSending(true)
    const result = await useRoomStore.getState().sendChat(message, channel)
    setSending(false)
    if (result.ok) setDraft((current) => current === draft ? '' : current)
  }

  return (
    <section className={compact ? 'online-chat' : 'online-panel online-chat'} aria-labelledby="online-chat">
      <header className={compact ? 'sr-only' : 'flex flex-wrap items-center justify-between gap-x-3'}>
        <h2 id="online-chat" tabIndex={-1} className="font-display text-xl font-bold">{title ?? online.chat}</h2>
        {!compact && <Button tone="secondary" className="lg:hidden" onClick={() => focusSection('online-players')}>{online.go_to_players}</Button>}
      </header>
      {lines.length > visible && <Button tone="secondary" onClick={showOlder}>Xem thêm tin cũ</Button>}
      <div className="online-chat-view">
        <ol ref={history} onScroll={updateScroll} tabIndex={0} role="log" aria-label={title ?? online.chat}
          className="online-chat-log grid content-start gap-2 overflow-y-auto rounded-xl border border-line bg-night/60 p-3">
          {lines.slice(-visible).map((line) => {
            if (line.kind === 'event') return <li key={line.id} className="text-sm text-text-2 wrap-anywhere">{eventText(line.event)}</li>
            if (line.kind === 'game') {
              const text = gameLineText(line.event, name)
              return text && <li key={line.id} className="text-sm text-text-2 wrap-anywhere">{text}</li>
            }
            const own = line.author.memberId === youId
            return (
              <li key={line.id} className={`min-w-0 rounded-lg border px-3 py-2 ${own ? 'ml-4 border-primary/35 bg-primary/10' : 'mr-4 border-line bg-surface-2'}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
                  <strong className="min-w-0 text-primary wrap-anywhere">{line.author.name}{own && <span className="ml-2 font-normal text-text-2">{online.you}</span>}</strong>
                  <time className="text-text-2" dateTime={new Date(line.at).toISOString()}>{timeFormat.format(line.at)}</time>
                </div>
                <p className="whitespace-pre-wrap wrap-anywhere">{line.text}</p>
              </li>
            )
          })}
        </ol>
        {lines.length === 0 && <p className="pointer-events-none absolute inset-x-3 top-3 text-sm text-text-2">{online.chat_empty}</p>}
        {!readingLatest && lines.length > seenCount && (
          <Button tone="secondary" className="absolute right-2 bottom-2 bg-surface-2!" onClick={showLatest}>{online.unread}</Button>
        )}
      </div>
      {writable && <form ref={composer} className="grid gap-2" onSubmit={(event) => void send(event)}>
        <label htmlFor={inputId} className={compact ? 'sr-only' : 'text-sm font-semibold'}>{online.chat_message}</label>
        <div className="flex items-start gap-2">
          <input id={inputId} name="chat-message" autoComplete="off" enterKeyHint="send"
            placeholder={compact ? online.chat_message + '…' : undefined} className="online-input flex-1" value={draft} onChange={(event) => setDraft([...event.target.value].slice(0, CHAT_MAX_LENGTH).join(''))} />
          <Button type="submit" className="px-3!" disabled={!connected || sending || !draft.trim()}>{online.send}</Button>
        </div>
        {(!compact || draftLength >= CHAT_MAX_LENGTH * 0.9) && <p className="text-right text-sm tabular-nums text-text-2">{draftLength}/{CHAT_MAX_LENGTH}</p>}
        {!compact && <OnlineError />}
      </form>}
    </section>
  )
}

function eventText(event: RoomEvent) {
  return format(uiText.online_events[event.code], {
    name: 'name' in event ? event.name : '',
    newName: event.code === 'member_renamed' ? event.newName : '',
  })
}
