import { useRef, useState, type RefObject } from 'react'

import { Button } from '../../components/Button.tsx'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { GameRoles } from '../../components/GameRoles.tsx'
import { LogView } from '../../components/LogView.tsx'
import { RoleDetail } from '../../components/RoleDetail.tsx'
import { UpdateNotice } from '../../components/UpdateNotice.tsx'
import { format } from '../../content/format.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import type { Choice, ClientView, TaskView } from '../../core/online/types.ts'
import { ROLE_IDS, type RoleId } from '../../core/roles/roleIds.ts'
import { useRoomStore, type OnlineRoom } from '../../online/roomStore.ts'
import { PhaseBackdrop } from '../game/PhaseBackdrop.tsx'
import { GameActions } from './GameActions.tsx'
import { GameBar } from './GameBar.tsx'
import { GameBoard, type TileMark } from './GameBoard.tsx'
import { GameChat } from './GameChat.tsx'
import { choiceText } from './gameLineText.ts'
import { GameNews } from './GameNews.tsx'
import { HostMenu } from './HostMenu.tsx'
import { OnlineDialog } from './OnlineDialog.tsx'
import { OwnCardDialog } from './OwnCardDialog.tsx'
import { RoomInvite } from './RoomInvite.tsx'
import { describeShot, describeVote, listNightTurns, type Turn } from './turns.ts'
import { useGameViewport } from './useGameViewport.ts'
import './GameRoom.css'

type Panel = 'roles' | 'card' | 'host' | 'log' | 'invite'
type Confirmation = ({ type: 'cancel' } | { type: 'shoot'; id: string }) & { stepId: string }

export function GameRoom({ room, game, connected, heading, onBack }: {
  room: OnlineRoom; game: ClientView; connected: boolean; heading: RefObject<HTMLHeadingElement | null>; onBack: () => void
}) {
  const { online, online_game: text } = uiText
  const shell = useRef<HTMLDivElement>(null)
  const [panel, setPanel] = useState<Panel>()
  const [chatOpen, setChatOpen] = useState(true)
  const [openTurn, setOpenTurn] = useState<{ stepId: string; key: string }>()
  const [shootingStep, setShootingStep] = useState<string>()
  const [pending, setPending] = useState(false)
  const [asked, setAsked] = useState<Confirmation>()
  useGameViewport(shell)

  const store = useRoomStore.getState()
  const isHost = room.hostId === room.youId
  const name = (id: string) => room.members.find((member) => member.id === id)?.name ??
    game.end?.game.players.find((player) => player.id === id)?.name ?? text.unknown_player
  const isShooting = shootingStep === game.stepId && game.shot?.canShoot === true
  const turns = listTurns(game, isShooting)
  const turn = turns.find(({ key }) => openTurn?.stepId === game.stepId && key === openTurn.key) ??
    turns.find(({ task }) => !task?.submission?.locked) ?? turns[0]
  const confirmation = asked?.stepId === game.stepId ? asked : undefined
  const isNight = game.phase === 'night' || game.phase === 'reveal' || game.pausedFrom?.phase === 'night'
  const hasTalk = game.phase === 'discussion' || game.phase === 'dawn'
  const closePanel = () => setPanel(undefined)

  async function run(action: () => Promise<unknown>) {
    setPending(true)
    try {
      await action()
    } finally {
      setPending(false)
    }
  }

  const submit = (task: TaskView, choice: Choice | null, isLocked: boolean) =>
    void run(() => store.play({ type: 'submit', task: task.id, choice, locked: isLocked }))

  function pick(id: string) {
    if (!turn) return
    if (turn.key === 'shot') return setAsked({ type: 'shoot', id, stepId: game.stepId })
    if (turn.key === 'vote') return void run(() => store.play({ type: 'vote', ballot: { kind: 'player', targetId: id } }))
    const choice = turn.choose?.(id)
    if (turn.task && choice !== undefined) submit(turn.task, choice, false)
  }

  function confirm({ type, ...rest }: Confirmation) {
    if (type === 'cancel') void store.gameHost('cancel')
    else if ('id' in rest) void store.play({ type: 'shoot', targetId: rest.id })
    setAsked(undefined)
    setShootingStep(undefined)
  }

  return (
    <div className="relative isolate">
      <PhaseBackdrop phase={isNight ? 'night' : 'day'} showWisps={false} />
      <UpdateNotice postponed />
      <div ref={shell} className="online-game" data-chat={chatOpen ? 'open' : 'closed'} data-talk={hasTalk}>
        <GameBar game={game} serverOffsetMs={room.serverOffsetMs} heading={heading} onBack={onBack} onShowRoles={() => setPanel('roles')} />
        <RoleChips game={game} />
        <main className="game-table online-panel">
          {!connected && <p role="status" className="text-sm text-warning">{online.reconnecting}</p>}
          <p className="font-semibold text-pretty">{turn?.prompt ?? getPhasePrompt(game, name)}</p>
          {!game.you && <p className="text-sm text-text-2">{text.watching}</p>}
          {game.you && game.phase !== 'end' && game.players.find(({ id }) => id === room.youId)?.dead && <p className="text-sm text-text-2">{text.you_are_dead}</p>}
          <GameNews phase={game.phase} name={name} />
          {game.end && game.end.alsoWinnerIds.length > 0 && <p>{format(text.also_winners, { names: game.end.alsoWinnerIds.map(name).join(', ') })}</p>}
          {turns.length > 1 && (
            <div role="group" aria-label={text.turns} className="flex flex-wrap gap-2">
              {turns.map(({ key, label }) => (
                <Button key={key} tone={key === turn?.key ? 'primary' : 'secondary'} className="grow px-3! py-2!" aria-pressed={key === turn?.key}
                  onClick={() => setOpenTurn({ stepId: game.stepId, key })}>{label}</Button>
              ))}
            </div>
          )}
          {game.phase === 'night' && game.sharedRole && (
            <ul className="text-sm text-text-2" aria-label={text.shared_choices}>
              {game.sharedRole.choices.map(({ playerId, chosen, choice }) => (
                <li key={playerId}>{name(playerId)}: {chosen ? choiceText(choice, name) : text.not_chosen_yet}</li>
              ))}
            </ul>
          )}
          {game.relic && game.phase === 'vote_result' && <RelicOffer relic={game.relic} connected={connected} name={name} />}
          <GameBoard room={room} game={game} turn={turn} marks={collectMarks(game, turns, name)} name={name} onPick={pick}
            disabled={!connected || pending || (turn?.task?.submission?.locked === true && turn.task.lockIsFinal)} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 text-sm text-text-2 wrap-anywhere">{listSpectators(room)}</p>
            <Button tone="secondary" className="px-3! py-2! text-sm!" onClick={() => setPanel('invite')}>{online.room_code} <span translate="no">{room.code}</span></Button>
          </div>
        </main>
        <GameActions game={game} turn={turn} isHost={isHost} connected={connected} pending={pending} isShooting={isShooting} name={name}
          onSubmit={submit} onShowCard={() => setPanel('card')} onShowLog={() => setPanel('log')} onManage={() => setPanel('host')}
          onToggleShot={() => {
            setShootingStep(isShooting ? undefined : game.stepId)
            setOpenTurn(isShooting ? undefined : { stepId: game.stepId, key: 'shot' })
          }} />
        <GameChat youId={room.youId} game={game} connected={connected} name={name} isOpen={chatOpen} onToggle={() => setChatOpen(!chatOpen)} />
      </div>

      {panel === 'roles' && <OnlineDialog title={text.roles} onClose={closePanel}>
        {() => <GameRoles roleIds={listRoles(game)} counts={game.roleCounts} options={game.options} />}
      </OnlineDialog>}
      {panel === 'card' && game.you && <OwnCardDialog own={game.you} connected={connected} options={game.options} name={name} onClose={closePanel} />}
      {panel === 'host' && isHost && <HostMenu room={room} game={game} connected={connected} onClose={closePanel}
        onCancelGame={() => setAsked({ type: 'cancel', stepId: game.stepId })} />}
      {panel === 'log' && game.end && <OnlineDialog title={text.show_log} onClose={closePanel}>
        {() => game.end && <LogView game={game.end.game} />}
      </OnlineDialog>}
      {panel === 'invite' && <OnlineDialog title={text.invite} onClose={closePanel}>{() => <RoomInvite code={room.code} />}</OnlineDialog>}
      {confirmation && (
        <ConfirmDialog danger title={confirmation.type === 'cancel' ? text.cancel_title : text.shoot_title}
          message={confirmation.type === 'cancel' ? text.cancel_message : format(text.shoot_message, { name: name(confirmation.id) })}
          confirmLabel={confirmation.type === 'cancel' ? text.cancel_game : text.shoot}
          onCancel={() => setAsked(undefined)} onConfirm={() => confirm(confirmation)} />
      )}
    </div>
  )
}

function RoleChips({ game }: { game: ClientView }) {
  const [opened, setOpened] = useState<RoleId>()
  return (
    <>
      <section className="game-roles online-panel" aria-label={uiText.online_game.roles}>
        <h2 className="mb-2 font-display font-bold">{uiText.online_game.roles}</h2>
        <ul className="flex flex-wrap gap-1.5">
          {listRoles(game).map((id) => (
            <li key={id}>
              <button type="button" className="control-surface min-h-10 rounded-lg border px-2.5 text-sm" aria-haspopup="dialog" onClick={() => setOpened(id)}>
                {getRoleText(id).name} <span className="text-text-2">×{game.roleCounts[id]}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      {/* outside the section, which a narrow window does not show */}
      {opened && <RoleDetail roleIds={[opened]} options={game.options} onClose={() => setOpened(undefined)} />}
    </>
  )
}

function RelicOffer({ relic, connected, name }: { relic: NonNullable<ClientView['relic']>; connected: boolean; name: (id: string) => string }) {
  const { online_game: text } = uiText
  const store = useRoomStore.getState()
  return (
    <section className="grid gap-2">
      <h2 className="font-bold">{text.take_role}</h2>
      {relic.candidates.map(({ fromId, roleId }) => (
        <Button key={fromId} tone={relic.choice === fromId ? 'primary' : 'secondary'} disabled={!connected} aria-pressed={relic.choice === fromId}
          onClick={() => void store.play({ type: 'relic', fromId })}>{name(fromId)} · {getRoleText(roleId).name}</Button>
      ))}
      <Button tone="secondary" aria-pressed={relic.choice === null} disabled={!connected} onClick={() => void store.play({ type: 'relic', fromId: null })}>{text.skip}</Button>
    </section>
  )
}

function listRoles(game: ClientView): RoleId[] {
  return ROLE_IDS.filter((id) => (game.roleCounts[id] ?? 0) > 0)
}

function listTurns(game: ClientView, isShooting: boolean): Turn[] {
  const shot = isShooting && game.shot && (game.phase === 'discussion' || game.phase === 'vote') ? [describeShot(game.shot)] : []
  if (game.phase === 'night') return listNightTurns(game.tasks)
  if (game.phase === 'vote' && game.vote?.canVote) return [describeVote(game.vote), ...shot]
  return shot
}

function listSpectators(room: OnlineRoom): string {
  const names = room.members.filter(({ kind }) => kind === 'spectator').map((member) => member.name)
  return names.length > 0 ? format(uiText.online_game.spectators, { names: names.join(', ') }) : ''
}

// what this device chose, then what the other wolves of the pack chose
function collectMarks(game: ClientView, turns: readonly Turn[], name: (id: string) => string): Map<string, TileMark[]> {
  const marks = new Map<string, TileMark[]>()
  const add = (id: string, mark: TileMark) => marks.set(id, [...(marks.get(id) ?? []), mark])
  const { online_game: text } = uiText
  for (const { key, label, selected } of turns) {
    selected.forEach((id) => add(id, { label: key === 'vote' ? text.your_vote : turns.length > 1 ? label : text.your_pick, isOwn: true }))
  }
  if (game.phase !== 'night') return marks
  const packVotes = (game.pack?.votes ?? []).filter(({ playerId }) => playerId !== game.you?.playerId)
  for (const id of new Set(packVotes.flatMap(({ targetIds }) => targetIds))) {
    const names = packVotes.filter(({ targetIds }) => targetIds.includes(id)).map(({ playerId }) => name(playerId))
    add(id, { label: format(text.pack_vote, { name: names.join(', ') }), isOwn: false })
  }
  return marks
}

function getPhasePrompt(game: ClientView, name: (id: string) => string): string {
  const { end, online_game: text } = uiText
  switch (game.phase) {
    case 'reveal':
      return game.you ? text.prompt_reveal : text.prompt_reveal_watch
    case 'night':
      return text.prompt_night
    case 'resolving':
      return text.prompt_resolving
    case 'dawn':
      return text.prompt_dawn
    case 'discussion':
      return game.settings.openVoteAutomatically ? text.prompt_discussion : text.prompt_discussion_host
    case 'vote':
      return text.prompt_no_vote
    case 'mayor':
      return game.mayor?.candidateId ? format(text.prompt_mayor_candidate, { name: name(game.mayor.candidateId) }) : text.prompt_mayor
    case 'vote_result':
      return text.prompt_vote_result
    case 'end':
      return game.end?.winner ? end[game.end.winner] : text.cancelled
    case 'paused':
      return text.prompt_paused
    case 'error':
      return text.prompt_error
  }
}
