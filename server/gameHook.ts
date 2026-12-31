import { completeSettings, createOnlineGame, ONLINE_READY_ROLE_IDS, step } from '../src/core/online/index.ts'
import { defaultOnlineDeck } from '../src/core/online/defaultDeck.ts'
import type { OnlineInput, RetriedInput, StepResult, Viewer } from '../src/core/online/types.ts'
import { CHOICE_OPTION_VALUES, RULE_OPTION_IDS, type RuleOptions } from '../src/core/options.ts'
import { getMaxCount } from '../src/core/setup.ts'
import type { RoleCounts } from '../src/core/types.ts'
import { MIN_ROOM_PLAYERS, type LineBody, type RoomSettings } from '../src/online/protocol.ts'
import type { DeferredReceipt, MemberRow } from './roomDatabase.ts'
import { rejectWith, type Outcome, type RoomContext } from './outcome.ts'
import { createId, createSecret } from './secrets.ts'

export function startGame(context: RoomContext): Outcome {
  const { room, members, now, online, db } = context
  if (room.phase !== 'lobby') return rejectWith('game_running')
  const players = members.flatMap(({ id, name, seat }) => seat === null ? [] : [{ id, name, seat }])
  if (players.length < MIN_ROOM_PLAYERS) return rejectWith('too_few_players')
  const settings = JSON.parse(room.settings) as RoomSettings
  const roleCounts = readRoleCounts(settings, players.length)
  if (!roleCounts) return rejectWith('invalid')
  const first = createOnlineGame({
    gameId: createId(), seed: createSecret(), players, roleCounts, settings: completeSettings(settings),
    options: readRuleOptions(settings),
  }, now)
  if ('createProblems' in first) return rejectWith('invalid')
  const result = step({ ...first.state, lineCount: db.nextLinePosition() }, { type: 'presence', onlineIds: [...online] }, now)
  return saveResult(context, result)
}

function readRoleCounts(settings: RoomSettings, count: number): RoleCounts | null {
  const { roles } = settings
  if (roles === undefined) return defaultOnlineDeck(count)
  if (roles === null || Array.isArray(roles) || typeof roles !== 'object') return null
  const counts: RoleCounts = {}
  for (const [key, value] of Object.entries(roles)) {
    const role = [...ONLINE_READY_ROLE_IDS].find((id) => id === key)
    if (role === undefined || typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > getMaxCount(role)) return null
    if (value > 0) counts[role] = value
  }
  return counts
}

function readRuleOptions(settings: RoomSettings): Partial<RuleOptions> {
  const { rules } = settings
  if (rules === null || Array.isArray(rules) || typeof rules !== 'object') return {}
  const options: Partial<RuleOptions> = {}
  for (const id of RULE_OPTION_IDS) {
    const value = rules[id]
    if (typeof value === 'boolean') options[id] = value
  }
  const sides = CHOICE_OPTION_VALUES.clairvoyant_sides.find((value) => value === rules.clairvoyant_sides)
  const voters = CHOICE_OPTION_VALUES.scapegoat_min_voters.find((value) => value === rules.scapegoat_min_voters)
  if (sides !== undefined) options.clairvoyant_sides = sides
  if (voters !== undefined) options.scapegoat_min_voters = voters
  return options
}

export function runGameInput(context: RoomContext, input: OnlineInput): Outcome {
  const { game, db, now } = context
  if (!game) return rejectWith('not_available')
  const lineCount = db.nextLinePosition()
  const state = lineCount === game.lineCount ? game : { ...game, lineCount }
  const result = step(state, input, now)
  if (result.reject) return rejectWith(result.reject)
  if (result.state === state) return { lines: [], changesView: false }
  const closedStep = result.state.stepId !== state.stepId || result.state.phase !== state.phase
  try {
    if (closedStep && input.type !== 'save_failed') context.beforeGameSave?.()
    const outcome = saveResult(context, result)
    if (state.saveRetry && !result.state.saveRetry) outcome.settled = db.settleReceipt(now)
    return outcome
  } catch (cause) {
    if (!closedStep || input.type === 'save_failed') throw cause
    throw new GameSaveError(input, now, getCommandValue(result.answer), cause)
  }
}

function saveResult({ db, members, now }: RoomContext, { state, lines, answer }: StepResult): Outcome {
  db.saveGame(state)
  const stored = lines.map(({ channel, body }) => {
    const line: LineBody = body.kind === 'chat'
      ? { kind: 'chat', author: describeAuthor(members, body.authorId), text: body.text }
      : { kind: 'game', event: body }
    return db.addLine(channel, line, now)
  })
  const value = getCommandValue(answer)
  return { value, lines: stored, changesView: true }
}

function getCommandValue(answer: StepResult['answer']) {
  return answer && answer.kind !== 'chat' ? { answer } : undefined
}

export class GameSaveError extends Error {
  constructor(
    readonly input: RetriedInput,
    readonly receivedAt: number,
    readonly value: Outcome['value'],
    cause: unknown,
  ) {
    super('The game step could not be saved', { cause })
  }
}

export function holdFailedTransition(context: RoomContext, error: GameSaveError, receipt?: DeferredReceipt): Outcome {
  if (!context.game) return rejectWith('not_available')
  const outcome = runGameInput(context, { type: 'save_failed', failed: { input: error.input, now: error.receivedAt } })
  if (!outcome.reject && receipt) {
    if (context.db.getDeferredReceipt()) {
      context.db.saveReply(receipt.key, receipt.reply, context.now)
      outcome.settled = { memberId: receipt.key.memberId, reply: receipt.reply }
    } else context.db.deferReceipt(receipt)
  }
  return outcome
}

function describeAuthor(members: readonly MemberRow[], id: string | null) {
  const member = members.find(({ id: memberId }) => memberId === id)
  return member ? { memberId: member.id, name: member.name, avatar: member.avatar }
    : { memberId: null, name: 'Gọi Hồn', avatar: null }
}

export function gameViewer(member: Pick<MemberRow, 'id' | 'kind'>): Viewer {
  return member.kind === 'player' ? { kind: 'player', id: member.id } : { kind: 'spectator' }
}
