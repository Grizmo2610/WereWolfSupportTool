import { getPlayer, isInPlay } from '../players.ts'
import { canWrite } from './channels.ts'
import { change, say, send, type Run } from './run.ts'
import type { ChannelId, OnlineReject, PlayerId } from './types.ts'

export const GHOST_MAX_CHARACTERS = 10
const GHOST_MAX_LENGTH = 40

export function writeLine(run: Run, playerId: PlayerId, channel: ChannelId, text: string): OnlineReject | undefined {
  if (!canWrite(run.state, { kind: 'player', id: playerId }, channel)) return 'not_allowed'
  if (text.trim() === '') return 'invalid'
  const player = getPlayer(run.core, playerId)
  if (channel === 'public' && run.state.phase !== 'end' && !isInPlay(player)) return giveClue(run, playerId, text)
  // the living never see who speaks to the dead
  const isMasked = channel === 'dead' && isInPlay(player)
  if (isMasked) change(run, { maskedAuthors: { ...run.state.maskedAuthors, [run.state.lineCount]: playerId } })
  say(run, channel, { kind: 'chat', authorId: isMasked ? null : playerId, text: text.normalize('NFC').trim().replace(/\s+/g, ' ') })
  return undefined
}

function giveClue(run: Run, playerId: PlayerId, text: string): OnlineReject | undefined {
  const clue = cleanClue(text)
  if (clue === undefined || !send(run, { type: 'ghost_clue', data: { clue } })) return 'invalid'
  say(run, 'public', { kind: 'chat', authorId: playerId, text: clue })
  return undefined
}

// counted the way people see characters, so an accent or an emoji is one
export function cleanClue(text: string): string | undefined {
  if (/[\r\n\v\f\u0085\u2028\u2029]/.test(text)) return undefined
  const joined = text.normalize('NFC').trim().replace(/\s+/g, ' ')
  const count = [...new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(joined)].length
  return count === 0 || count > GHOST_MAX_CHARACTERS || joined.length > GHOST_MAX_LENGTH ? undefined : joined
}
