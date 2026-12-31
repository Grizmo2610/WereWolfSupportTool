import { isInPlay, listPlayers } from '../players.ts'
import { isVotable } from './roleNews.ts'
import type { Run } from './run.ts'
import type { CastVote, LineBody, PlayerId, Verdict } from './types.ts'

export function rankBallots(run: Pick<Run, 'core' | 'state'>): { verdict: Verdict; line: LineBody } {
  const votes = listVotes(run)
  const cast = votes.flatMap(({ targetId }) => targetId ?? [])
  const voterCount = votes.length
  const valid = cast.length * 2 > voterCount
  return {
    verdict: valid ? findVerdict(cast) : { kind: 'void' },
    line: { kind: 'ballots', votes, voterCount, castCount: cast.length, neededCount: Math.floor(voterCount / 2) + 1, valid },
  }
}

// someone who has died unannounced counts like anybody else, since leaving them out would tell on them
function listVotes({ core, state }: Pick<Run, 'core' | 'state'>): CastVote[] {
  return listPlayers(core)
    .filter((player) => isInPlay(player) && !core.day?.voteless.includes(player.id))
    .map(({ id }): CastVote => {
      const ballot = state.ballots[id]
      if (ballot?.kind === 'player' && isVotable({ core }, ballot.targetId)) return { voterId: id, vote: 'player', targetId: ballot.targetId }
      return { voterId: id, vote: ballot?.kind === 'skip' ? 'skip' : 'absent' }
    })
}

function findVerdict(cast: readonly PlayerId[]): Verdict {
  const counts = new Map<PlayerId, number>()
  for (const id of cast) counts.set(id, (counts.get(id) ?? 0) + 1)
  const most = Math.max(...counts.values())
  const [targetId, ...others] = [...counts.keys()].filter((id) => counts.get(id) === most)
  return targetId === undefined || others.length > 0 ? { kind: 'tie' } : { kind: 'player', targetId }
}
