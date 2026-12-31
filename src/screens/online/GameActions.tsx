import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import type { Choice, ClientView, TaskView } from '../../core/online/types.ts'
import { useRoomStore } from '../../online/roomStore.ts'
import { choiceText } from './gameLineText.ts'
import { OnlineError } from './OnlineError.tsx'
import { isIncomplete, type Turn } from './turns.ts'

const SIDES = ['wolf', 'village'] as const
const DIRECTIONS = ['left', 'right'] as const

export function GameActions({ game, turn, isHost, connected, pending, isShooting, name, onSubmit, onShowCard, onToggleShot, onShowLog, onManage }: {
  game: ClientView
  turn: Turn | undefined
  isHost: boolean
  connected: boolean
  pending: boolean
  isShooting: boolean
  name: (id: string) => string
  onSubmit: (task: TaskView, choice: Choice | null, isLocked: boolean) => void
  onShowCard: () => void
  onToggleShot: () => void
  onShowLog: () => void
  onManage: () => void
}) {
  const { online_game: text } = uiText
  const store = useRoomStore.getState()
  const task = game.phase === 'night' ? turn?.task : undefined
  const canShoot = game.shot?.canShoot && (game.phase === 'discussion' || game.phase === 'vote')
  const candidate = game.mayor?.candidateId
  return (
    <section className="game-actions control-panel" aria-label={text.actions}>
      {task && <TaskStatus task={task} name={name} />}
      {turn?.key === 'vote' && <p role="status" className="text-sm">{getVoteStatus(game, name)}</p>}
      <OnlineError />
      <div className="flex flex-wrap items-stretch gap-2">
        {game.you && game.phase !== 'end' && <Button tone="secondary" className="grow" aria-haspopup="dialog" disabled={!connected} onClick={onShowCard}>{text.own_card}</Button>}
        {task && <TaskButtons task={task} disabled={!connected || pending} onSubmit={onSubmit} />}
        {turn?.key === 'vote' && (
          <Button tone="secondary" className="grow" aria-pressed={game.vote?.ballot?.kind === 'skip'} disabled={!connected || pending}
            onClick={() => void store.play({ type: 'vote', ballot: { kind: 'skip' } })}>{text.skip_vote}</Button>
        )}
        {canShoot && <Button tone={isShooting ? 'primary' : 'secondary'} className="grow" aria-pressed={isShooting} disabled={!connected} onClick={onToggleShot}>
          {isShooting ? text.stop_shooting : text.shoot}
        </Button>}
        {game.mayor?.canPardon && game.phase === 'mayor' && (
          <Button className="grow" disabled={!connected || game.mayor.pardoned || !candidate} onClick={() => void store.play({ type: 'pardon' })}>
            {game.mayor.pardoned ? text.pardoned : candidate ? format(text.pardon, { name: name(candidate) }) : text.pardon_nobody}
          </Button>
        )}
        {game.phase === 'end' && <Button tone="secondary" className="grow" onClick={onShowLog}>{text.show_log}</Button>}
        {isHost && <HostButtons game={game} disabled={!connected} onManage={onManage} />}
      </div>
    </section>
  )
}

function TaskStatus({ task, name }: { task: TaskView; name: (id: string) => string }) {
  const { online_game: text } = uiText
  const { submission } = task
  if (submission?.locked) {
    const chosen = submission.choice ? format(text.locked, { choice: choiceText(submission.choice, name) }) : text.locked_skip
    return <p role="status" className="text-sm font-semibold text-success">{chosen}{!task.lockIsFinal && ` ${text.can_change}`}</p>
  }
  return <p role="status" className="text-sm">
    {submission?.choice ? format(text.chosen, { choice: choiceText(submission.choice, name) }) : text.not_chosen}
  </p>
}

function TaskButtons({ task, disabled, onSubmit }: {
  task: TaskView; disabled: boolean; onSubmit: (task: TaskView, choice: Choice | null, isLocked: boolean) => void
}) {
  const { online_game: text } = uiText
  const choice = task.submission?.choice ?? null
  const isLocked = task.submission?.locked === true
  const inactive = disabled || (isLocked && task.lockIsFinal)
  return (
    <>
      {task.kind === 'side' && SIDES.map((side) => (
        <Button key={side} tone="secondary" className="grow" disabled={inactive} aria-pressed={choice?.side === side}
          onClick={() => onSubmit(task, { targetIds: [], side }, false)}>{side === 'wolf' ? text.join_wolves : text.join_village}</Button>
      ))}
      {task.kind === 'direction' && DIRECTIONS.map((direction) => (
        <Button key={direction} tone="secondary" className="grow" disabled={inactive} aria-pressed={choice?.direction === direction}
          onClick={() => onSubmit(task, { targetIds: [], direction }, false)}>{direction === 'left' ? text.left : text.right}</Button>
      ))}
      {task.kind === 'arson' && (
        <Button tone="secondary" className="grow" disabled={inactive} aria-pressed={choice?.burn === true}
          onClick={() => onSubmit(task, choice?.burn ? null : { targetIds: [], burn: true }, false)}>{text.burn}</Button>
      )}
      {task.can.convert && (
        <Button tone="secondary" className="grow" disabled={inactive || !choice?.targetIds.length} aria-pressed={choice?.convert === true}
          onClick={() => choice && onSubmit(task, { ...choice, convert: !choice.convert }, false)}>{text.convert}</Button>
      )}
      {!task.required && <Button tone="secondary" className="grow" disabled={inactive || (isLocked && !choice)} onClick={() => onSubmit(task, null, true)}>{text.skip}</Button>}
      <Button className="grow" disabled={inactive || isLocked || isIncomplete(task)} onClick={() => onSubmit(task, choice, true)}>
        {isLocked ? text.lock_done : text.lock}
      </Button>
    </>
  )
}

function HostButtons({ game, disabled, onManage }: { game: ClientView; disabled: boolean; onManage: () => void }) {
  const { online_game: text } = uiText
  const store = useRoomStore.getState()
  return (
    <>
      {game.phase === 'discussion' && <Button className="grow" disabled={disabled} onClick={() => void store.gameHost('open_vote')}>{text.open_vote}</Button>}
      {game.phase === 'paused' && <Button className="grow" disabled={disabled} onClick={() => void store.gameHost('resume')}>{text.resume}</Button>}
      {game.phase === 'error' && <Button className="grow" disabled={disabled} onClick={() => void store.gameHost('retry_save')}>{text.retry_save}</Button>}
      {game.phase === 'end' && <Button className="grow" disabled={disabled} onClick={() => void store.gameHost('return_to_lobby')}>{text.return_to_lobby}</Button>}
      <Button tone="secondary" className="grid min-w-12 place-items-center px-0!" aria-label={text.host_menu} title={text.host_menu} aria-haspopup="dialog" onClick={onManage}>
        <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
          <circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
        </svg>
      </Button>
    </>
  )
}

function getVoteStatus({ vote }: ClientView, name: (id: string) => string): string {
  const { online_game: text } = uiText
  if (vote?.ballot?.kind === 'player') return format(text.voted, { name: name(vote.ballot.targetId) })
  return vote?.ballot ? text.voted_skip : text.not_voted
}
