import { useEffect, useState } from 'react'

import { AvatarImage } from '../../components/AvatarPicker.tsx'
import { Button } from '../../components/Button.tsx'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { LogView } from '../../components/LogView.tsx'
import { RoleCardFace } from '../../components/RoleCardFace.tsx'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import type { ClientView, OnlinePhase } from '../../core/online/types.ts'
import { ROLE_IDS } from '../../core/roles/roleIds.ts'
import type { ChannelId } from '../../online/protocol.ts'
import { useRoomStore, type OnlineRoom } from '../../online/roomStore.ts'
import { choiceText } from './gameLineText.ts'
import { NightTask, TargetButtons } from './NightTask.tsx'
import { OnlineError } from './OnlineError.tsx'
import { OnlineDialog } from './OnlineDialog.tsx'
import { RoomAdmin } from './RoomAdmin.tsx'
import { RoomChat } from './RoomChat.tsx'
import { RoomInvite } from './RoomInvite.tsx'
import { focusSection } from './roomLocation.ts'

const phaseNames: Record<OnlinePhase, string> = {
  reveal: 'Xem thẻ', night: 'Ban đêm', resolving: 'Đang tính kết quả', dawn: 'Trời sáng',
  discussion: 'Thảo luận', vote: 'Bỏ phiếu', mayor: 'Chờ Thị Trưởng',
  vote_result: 'Kết quả bỏ phiếu', end: 'Kết thúc ván', paused: 'Đang tạm dừng', error: 'Chưa lưu được kết quả',
}

export function GameRoom({ room, game, connected }: { room: OnlineRoom; game: ClientView; connected: boolean }) {
  const [selectedChannel, selectChannel] = useState<ChannelId>('public')
  const [manage, setManage] = useState<string>()
  const [pendingConfirm, setConfirmation] = useState<({ type: 'cancel' } | { type: 'shoot'; id: string }) & { stepId: string }>()
  const [showLog, setShowLog] = useState(false)
  const [showInvite, setShowInvite] = useState(false)
  const channel = game.readable.includes(selectedChannel) ? selectedChannel : 'public'
  const store = useRoomStore.getState()
  const isHost = room.hostId === room.youId
  const name = (id: string) => room.members.find((member) => member.id === id)?.name ??
    game.end?.game.players.find((player) => player.id === id)?.name ?? 'Người chơi'
  const channelName = (id: ChannelId) => {
    if (id === 'public') return 'Chung'
    if (id === 'pack') return 'Sói'
    if (id === 'dead') return 'Người chết'
    if (id.startsWith('role:')) return getRoleText(ROLE_IDS.find((role) => role === id.slice(5)) ?? 'villager').name
    return id === 'private:' + room.youId ? 'Riêng' : name(id.slice(8))
  }
  const targetMember = room.members.find(({ id }) => id === manage)
  const confirmation = pendingConfirm?.stepId === game.stepId ? pendingConfirm : undefined
  const finalGame = game.end?.game
  const spectators = room.members.filter(({ kind }) => kind === 'spectator')
  const publicCandidate = game.mayor?.candidateId
  const title = phaseNames[game.phase] + (game.round > 0 ? ' · ' + game.round : '')
  return (
    <>
      {!connected && <p role="status">Đang kết nối lại…</p>}
      <header className="online-panel mb-3 flex flex-wrap items-center gap-2">
        <h2 id="online-players" tabIndex={-1} className="font-display text-xl font-bold">{title}</h2>
        <GameClock deadline={game.deadline} remainingMs={game.pausedFrom?.remainingMs ?? null} serverOffsetMs={room.serverOffsetMs} />
        <Button className="ml-auto" tone="secondary" onClick={() => setShowInvite(true)}>Mã phòng {room.code}</Button>
        <Button className="lg:hidden" tone="secondary" onClick={() => focusSection('online-chat')}>Tới chat</Button>
      </header>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="grid min-w-0 gap-3 lg:col-start-2 lg:row-start-1">
          <section className="online-panel grid gap-3" aria-label="Bàn chơi">
            {game.you && connected && <OwnCard key={game.you.roleId} own={game.you} name={name} />}
            {!game.you && <p className="text-sm text-text-2">Bạn đang xem ván.</p>}
            <ul className="online-board grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {game.players.map((player) => {
                const finalRole = game.end?.roles.find(({ playerId }) => playerId === player.id)
                const revealedRole = finalRole?.roleId ?? player.card?.roleId
                const member = room.members.find(({ id }) => id === player.id)
                const isPack = game.pack?.memberIds.includes(player.id)
                return (
                  <li key={player.id} data-dead={player.dead} className="online-board-seat min-w-0 rounded-xl border border-line p-2">
                    {member && <AvatarImage avatar={member.avatar} size={28} />}
                    <strong className="block wrap-anywhere">{player.seat + 1}. {name(player.id)}</strong>
                    <span className="text-xs text-text-2">{player.dead ? 'Đã chết' : member?.isOnline ? 'Còn sống' : 'Mất kết nối'}</span>
                    {member?.isHost && <span className="block text-xs text-primary">Chủ phòng</span>}
                    {isPack && !revealedRole && <span className="block text-xs text-wolf">Cùng đàn</span>}
                    {player.muted && <span className="block text-xs text-warning">Cấm nói</span>}
                    {player.voteless && <span className="block text-xs text-warning">Cấm bầu</span>}
                    {revealedRole && <span className="block text-sm">{getRoleText(revealedRole).name}</span>}
                    {finalRole?.previousRoles.length ? <span className="block text-xs text-text-2">
                      Trước đó: {finalRole.previousRoles.map((roleId) => getRoleText(roleId).name).join(' → ')}
                    </span> : null}
                  </li>
                )
              })}
            </ul>
            {spectators.length > 0 && <p className="text-sm text-text-2 wrap-anywhere">Người xem: {spectators.map((member) => member.name).join(', ')}</p>}
            {game.end && <>
              <p className="font-display text-2xl font-bold">{game.end.winner ? uiText.end[game.end.winner] : 'Ván đã hủy'}</p>
              {game.end.alsoWinnerIds.length > 0 && <p>Cùng thắng: {game.end.alsoWinnerIds.map(name).join(', ')}</p>}
              <Button tone="secondary" onClick={() => setShowLog(true)}>Xem nhật ký ván</Button>
            </>}
          </section>
          {publicCandidate && game.phase === 'mayor' && <p role="status" className="online-panel">Người đang chờ kết quả: {name(publicCandidate)}</p>}
          {game.pack?.votes.length ? <section className="online-panel" aria-label="Phiếu của đàn Sói">
            <h3 className="font-bold">Phiếu của đàn Sói</h3>
            <ul>{game.pack.votes.map(({ playerId, targetIds }) =>
              <li key={playerId}>{name(playerId)} chọn {targetIds.map(name).join(', ')}</li>)}</ul>
          </section> : null}
          {game.phase === 'night' && game.sharedRole && <section className="online-panel">
            <h3 className="font-bold">Lựa chọn của người cùng vai</h3>
            <ul>{game.sharedRole.choices.map(({ playerId, chosen, choice }) =>
              <li key={playerId}>{name(playerId)} · {chosen ? choiceText(choice, name) : 'chưa chọn'}</li>)}</ul>
          </section>}
          {game.phase === 'night' && game.tasks.map((task) => (
            <NightTask key={game.stepId + ':' + task.id} task={task} disabled={!connected} name={name} />
          ))}
          {game.phase === 'vote' && game.vote?.canVote && (
            <section className="online-panel grid gap-2" aria-label="Chọn người bị treo">
              <TargetButtons slots={game.vote.slots} name={name} disabled={!connected}
                selected={game.vote.ballot?.kind === 'player' ? [game.vote.ballot.targetId] : []}
                pick={(id) => void store.play({ type: 'vote', ballot: { kind: 'player', targetId: id } })} />
              <Button tone="secondary" aria-pressed={game.vote.ballot?.kind === 'skip'} disabled={!connected}
                onClick={() => void store.play({ type: 'vote', ballot: { kind: 'skip' } })}>Bỏ qua lượt bỏ phiếu</Button>
            </section>
          )}
          {game.mayor?.canPardon && game.phase === 'mayor' && (
            <Button disabled={!connected || game.mayor.pardoned || !publicCandidate} onClick={() => void store.play({ type: 'pardon' })}>
              {game.mayor.pardoned ? 'Đã gửi lựa chọn cứu' : 'Cứu' + (publicCandidate ? ' ' + name(publicCandidate) : '')}
            </Button>
          )}
          {game.shot?.canShoot && (game.phase === 'discussion' || game.phase === 'vote') && (
            <section className="online-panel grid gap-2">
              <h3 className="font-bold">Bắn</h3>
              <TargetButtons slots={game.shot.slots} name={name} disabled={!connected} selected={[]}
                pick={(id) => setConfirmation({ type: 'shoot', id, stepId: game.stepId })} />
            </section>
          )}
          {game.relic && game.phase === 'vote_result' && (
            <section className="online-panel grid gap-2">
              <h3 className="font-bold">Nhận vai</h3>
              {game.relic.candidates.map(({ fromId, roleId }) => (
                <Button key={fromId} tone="secondary" disabled={!connected} aria-pressed={game.relic?.choice === fromId}
                  onClick={() => void store.play({ type: 'relic', fromId })}>{name(fromId)} · {getRoleText(roleId).name}</Button>
              ))}
              <Button tone="secondary" disabled={!connected} onClick={() => void store.play({ type: 'relic', fromId: null })}>Bỏ qua</Button>
            </section>
          )}
          {isHost && <div className="flex flex-wrap gap-2">
            {game.phase === 'discussion' && <>
              <Button disabled={!connected} onClick={() => void store.gameHost('open_vote')}>Mở bỏ phiếu</Button>
              <Button tone="secondary" disabled={!connected} onClick={() => void store.gameHost('add_time')}>Thêm 1 phút</Button>
            </>}
            {game.phase === 'paused' && <Button disabled={!connected} onClick={() => void store.gameHost('resume')}>Chơi tiếp</Button>}
            {game.phase === 'error' && <Button disabled={!connected} onClick={() => void store.gameHost('retry_save')}>Thử lưu lại</Button>}
            {game.phase === 'end' && <Button disabled={!connected} onClick={() => void store.gameHost('return_to_lobby')}>Về phòng chờ</Button>}
            {!['paused', 'resolving', 'end', 'error'].includes(game.phase) && <Button tone="secondary" disabled={!connected}
              onClick={() => void store.gameHost('pause')}>Tạm dừng</Button>}
            {game.phase !== 'end' && <Button tone="danger" disabled={!connected} onClick={() => setConfirmation({ type: 'cancel', stepId: game.stepId })}>Hủy ván</Button>}
            <Button tone="secondary" disabled={!connected} onClick={() => setManage('members')}>Quản lý người chơi</Button>
          </div>}
          <OnlineError />
        </div>
        <div className="grid min-w-0 gap-2 lg:col-start-1 lg:row-start-1">
          <details className="online-panel">
            <summary className="cursor-pointer font-semibold">Vai trong ván</summary>
            <ul className="mt-2 grid grid-cols-2 gap-1 text-sm">
              {ROLE_IDS.filter((role) => game.roleCounts[role]).map((role) => (
                <li key={role}>{getRoleText(role).name} · {game.roleCounts[role]}</li>
              ))}
            </ul>
          </details>
          <nav className="flex flex-wrap gap-2" aria-label="Kênh chat">
            {game.readable.map((id) => (
              <Button key={id} tone={channel === id ? 'primary' : 'secondary'} aria-pressed={channel === id} onClick={() => selectChannel(id)}>
                {channelName(id)}
              </Button>
            ))}
          </nav>
          <RoomChat key={channel} youId={room.youId} connected={connected} channel={channel} title={'Kênh ' + channelName(channel)}
            writable={game.writable.includes(channel)} />
        </div>
      </div>
      {confirmation && <ConfirmDialog title={confirmation.type === 'cancel' ? 'Hủy ván?' : 'Dùng kỹ năng bắn?'}
        message={confirmation.type === 'cancel' ? 'Ván sẽ kết thúc và mọi người được xem vai.' : 'Bạn sẽ bắn ' + name(confirmation.id) + '.'}
        confirmLabel={confirmation.type === 'cancel' ? 'Hủy ván' : 'Bắn'} danger
        onCancel={() => setConfirmation(undefined)} onConfirm={() => {
          if (confirmation.type === 'cancel') void store.gameHost('cancel')
          else void store.play({ type: 'shoot', targetId: confirmation.id })
          setConfirmation(undefined)
        }} />}
      {isHost && manage && <OnlineDialog title={targetMember?.name ?? 'Quản lý người chơi'} onClose={() => setManage(undefined)}>
        {(close) => targetMember ? <RoomAdmin member={targetMember} onDone={close} canRemove={game.phase === 'end'} /> : (
          <div className="grid gap-2">
            {room.members.filter(({ isYou }) => !isYou).map((member) => (
              <Button key={member.id} tone="secondary" onClick={() => setManage(member.id)}>{member.name}</Button>
            ))}
          </div>
        )}
      </OnlineDialog>}
      {showLog && finalGame && <OnlineDialog title="Nhật ký ván" onClose={() => setShowLog(false)}>
        {() => <LogView game={finalGame} />}
      </OnlineDialog>}
      {showInvite && <OnlineDialog title="Mời vào phòng" onClose={() => setShowInvite(false)}>
        {() => <RoomInvite code={room.code} />}
      </OnlineDialog>}
    </>
  )
}

function OwnCard({ own, name }: { own: NonNullable<ClientView['you']>; name: (id: string) => string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const close = () => setOpen(false)
    const closeIfHidden = () => {
      if (document.hidden) close()
    }
    window.addEventListener('blur', close)
    document.addEventListener('visibilitychange', closeIfHidden)
    return () => {
      window.removeEventListener('blur', close)
      document.removeEventListener('visibilitychange', closeIfHidden)
    }
  }, [])
  return <>
    <Button tone="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Úp thẻ' : 'Xem thẻ của tôi'}</Button>
    {open && <div className="grid gap-2">
      <div className="mx-auto w-48 max-w-full"><RoleCardFace roleId={own.roleId} /></div>
      {own.bonds.length > 0 && <ul className="grid gap-1 text-sm">
        {own.bonds.map(({ kind, ids }) => <li key={kind + ':' + ids.join(',')}>
          {kind === 'couple' ? 'Cặp đôi' : kind === 'twin' ? 'Song Sinh' : 'Bà Ngoại và Khăn Đỏ'}: {ids.filter((id) => id !== own.playerId).map(name).join(', ')}
        </li>)}
      </ul>}
      {own.markedIds?.length ? <p className="text-sm">Đã đánh dấu: {own.markedIds.map(name).join(', ')}</p> : null}
      {own.recruitedIds?.length ? <p className="text-sm">Đã chiêu mộ: {own.recruitedIds.map(name).join(', ')}</p> : null}
      {own.dousedIds?.length ? <p className="text-sm">Đã tẩm xăng: {own.dousedIds.map(name).join(', ')}</p> : null}
    </div>}
  </>
}

function GameClock({ deadline, remainingMs, serverOffsetMs }: { deadline: number | null; remainingMs: number | null; serverOffsetMs: number }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (deadline === null) return
    const timer = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [deadline])
  if (deadline === null && remainingMs === null) return null
  const seconds = Math.max(0, Math.ceil((deadline === null ? remainingMs ?? 0 : deadline - now - serverOffsetMs) / 1000))
  return <p role="timer" className="font-display text-2xl tabular-nums">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</p>
}
