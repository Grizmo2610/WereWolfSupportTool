import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import type { TurnResult } from '../../core/night.ts'
import type { Choice, TaskId } from '../../core/online/types.ts'
import type { RoleId } from '../../core/roles/roleIds.ts'
import type { LineBody } from '../../online/protocol.ts'

type GameEvent = Extract<LineBody, { kind: 'game' }>['event']
type PlayerName = (id: string) => string

export function taskName(id: TaskId): string {
  if (id === 'suspect') return 'Bạn nghi ai?'
  if (id === 'wolf_pack') return 'Đàn Sói'
  return getRoleText(id.replace('bonus:', '') as RoleId).name
}

export function choiceText(choice: Choice | null, name: PlayerName): string {
  if (!choice) return 'bỏ qua'
  if (choice.burn) return 'đốt'
  if (choice.side) return choice.side === 'wolf' ? 'theo Sói' : 'theo Dân làng'
  if (choice.direction) return choice.direction === 'left' ? 'bên trái' : 'bên phải'
  const targets = [...choice.targetIds, ...(choice.extraBite ? [choice.extraBite] : [])].map(name)
  if (choice.save) targets.push('cứu ' + name(choice.save))
  if (choice.poison) targets.push('đầu độc ' + name(choice.poison))
  return targets.join(', ') || 'bỏ qua'
}

function resultText(result: TurnResult): string {
  switch (result.kind) {
    case 'side':
      return result.side === 'wolf' ? 'Sói' : result.side === 'village' ? 'Dân làng' : 'Trung lập'
    case 'role':
      return getRoleText(result.roleId).name
    case 'same_side':
      return result.same ? 'cùng phe' : 'khác phe'
    case 'has_wolf':
      return result.found ? 'có Sói trong nhóm' : 'không có Sói trong nhóm'
    case 'wolf_name':
      return 'là Sói'
    case 'aura':
      return 'có vai đặc biệt'
  }
}

export function gameLineText(event: GameEvent, name: PlayerName): string {
  switch (event.kind) {
    case 'ghost':
      return name(event.playerId) + ' là Hồn Ma.'
    case 'dawn':
      return event.dead.length === 0 ? 'Đêm qua không ai chết.' : 'Đêm qua đã chết: ' +
        event.dead.map(({ playerId, roleId }) => name(playerId) + (roleId ? ' (' + getRoleText(roleId).name + ')' : '')).join(', ')
    case 'silenced':
      return 'Không được nói: ' + event.mutedIds.map(name).join(', ') +
        (event.votelessIds.length ? '. Không được bỏ phiếu: ' + event.votelessIds.map(name).join(', ') : '') + '.'
    case 'two_lynches':
      return 'Hôm nay làng có hai lượt treo.'
    case 'lynched':
      return name(event.playerId) + ' đã bị treo.'
    case 'scapegoat_died':
      return name(event.playerId) + ' chết thay khi làng hòa phiếu.'
    case 'tie':
      return 'Hòa phiếu. Không ai bị treo.'
    case 'nobody_lynched':
      return 'Không ai bị treo.'
    case 'shot':
      return name(event.playerId) + ' đã bị bắn.'
    case 'ballots':
      return (event.valid ? 'Bỏ phiếu có hiệu lực' : 'Bỏ phiếu không đủ số phiếu') +
        ' (' + event.castCount + '/' + event.neededCount + ' cần có). ' + event.votes.map(({ voterId, vote, targetId }) =>
          name(voterId) + (vote === 'player' && targetId ? ' bầu ' + name(targetId) : vote === 'skip' ? ' bỏ qua' : ' không bầu')).join(' · ')
    case 'paused':
      return event.reason === 'away' ? 'Ván tạm dừng vì quá nửa số người chơi mất kết nối.' :
        event.reason === 'idle' ? 'Ván tạm dừng vì bàn chơi không hoạt động.' : 'Ván đang tạm dừng.'
    case 'resumed':
      return 'Ván tiếp tục.'
    case 'cancelled':
      return 'Ván đã bị hủy.'
    case 'roles_swapped':
      return 'Có người đổi vai.'
    case 'winner':
      return uiText.end[event.winner]
    case 'joined':
    case 'left':
      return event.playerIds.map(name).join(', ') + (event.kind === 'joined' ? ' đã vào kênh.' : ' đã rời kênh.')
    case 'pack_target':
      return event.targetIds.length ? 'Đàn Sói chọn ' + event.targetIds.map(name).join(', ') + (event.convert ? ' và dùng kỹ năng đổi vai.' : '.') : 'Đàn Sói bỏ qua.'
    case 'pack_sick':
      return 'Đàn Sói mất lượt cắn vì bị bệnh.'
    case 'double_bite':
      return 'Đàn Sói có thể cắn hai người đêm nay.'
    case 'shared_choice':
      return taskName(event.turn) + ' chọn ' + choiceText(event.choice, name) + '.'
    case 'choice':
      return 'Đêm ' + event.round + ' · ' + taskName(event.task) + ' · ' + (event.auto ? 'App chọn ' : '') + choiceText(event.choice, name)
    case 'result':
      return 'Đêm ' + event.round + ' · ' + taskName(event.turn) + ' · ' + event.targetIds.map(name).join(', ') + ' · ' + resultText(event.result)
    case 'gamble':
      return 'Con Bạc nhắm ' + name(event.targetId) + (event.right ? ' và trúng.' : ' và trượt.')
    case 'landed':
      return taskName(event.turn) + ' chọn ' + name(event.targetId) + (event.success ? ' và thành công.' : ' nhưng không có tác dụng.')
    case 'new_role':
      return 'Vai mới của bạn là ' + getRoleText(event.roleId).name + '.'
    case 'bond':
      return (event.bond === 'couple' ? 'Người yêu' : event.bond === 'twin' ? 'Song Sinh còn lại' : 'Người cùng nhóm Bà Ngoại và Khăn Đỏ') + ' là ' + name(event.playerId) + '.'
    case 'vote_removed':
      return 'Đã bỏ phiếu cắn ' + name(event.playerId) + ' vì người này thức cùng đàn.'
    case 'shot_fired':
      return 'Bạn đã bắn ' + name(event.targetId) + '.'
    case 'pardoned':
      return name(event.playerId) + ' đã được cứu.'
    case 'prince_shown':
      return name(event.playerId) + ' lộ vai Hoàng Tử và sống.'
  }
}
