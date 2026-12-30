import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { getResultText } from '../../content/logText.ts'
import { getNarration } from '../../content/narration.ts'
import { uiText } from '../../content/ui.ts'
import { getTurnResult, isFakeTurn, isPackSick, type TurnResult } from '../../core/night.ts'
import { getPlayer } from '../../core/players.ts'
import { isGamblerRight } from '../../core/resolver.ts'
import type { GameState, NightTurn, TurnAction } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { Narration } from './Narration.tsx'
import { StickyActions } from './StickyActions.tsx'

export function TurnDonePanel({ turn }: { turn: NightTurn }) {
  const { night } = uiText
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const { sleep } = getNarration(turn)
  const huntBlocked = turn.id === 'silver_wolf' && isPackSick(state, turn)
  const fake = !huntBlocked && isFakeTurn(state, turn)

  return (
    <>
      <div className="space-y-6">
        {fake ? <p className="text-base text-text-2">{night.fake_hint}</p> : <TurnOutcome turn={turn} />}
        {!huntBlocked && sleep && <Narration text={sleep} />}
      </div>
      <StickyActions>
        <Button className="col-span-2" onClick={() => dispatch({ type: 'next_turn' })}>{night.next_turn}</Button>
      </StickyActions>
    </>
  )
}

function TurnOutcome({ turn }: { turn: NightTurn }) {
  const { night } = uiText
  const { state } = useGame()
  const action = state.night?.actions[turn.id]
  const names = action?.targetIds.map((id) => getPlayer(state, id).name) ?? []
  const [name = ''] = names

  if (isPackSick(state, turn)) {
    const message = turn.id === 'silver_wolf' ? night.silver_wolf_pack_sick : night.pack_sick
    return <p className="text-xl font-semibold text-warning">{message}</p>
  }
  if (turn.kind === 'assign') return <p className="text-base text-text-2">{night.assigned}</p>
  if (turn.id === 'ghost') return <p className="text-base text-text-2">{night.ghost_done}</p>
  if (turn.kind === 'meet') return <p className="text-base text-text-2">{night.met}</p>
  if (!action && turn.id === 'silver_wolf') return <p className="text-xl font-semibold">{night.silver_wolf_skipped}</p>
  if (!action) return <p className="text-xl font-semibold">{turn.id === 'stand_in' ? night.stand_in_skipped : night.skipped}</p>
  if (action.burn) return <p className="text-xl font-semibold">{night.burned}</p>
  // the reached wolf is never named, since the tamer may be looking
  if (action.direction !== undefined) {
    return <p className="text-xl font-semibold">{format(night.tamed, { side: night[`side_${action.direction}`] })}</p>
  }
  if (action.side !== undefined) return <p className="text-xl font-semibold">{night[`chose_${action.side}`]}</p>
  if (action.targetIds.length === 0 && turn.kind === 'draw') {
    return <p className="text-xl font-semibold">{turn.id === 'aura_seer' ? night.aura_none : night.no_wolf_left}</p>
  }

  const result = getTurnResult(state, turn.id, action.targetIds)
  if (result) {
    const isTrailReading = turn.id === 'trail_reader' && result.kind === 'has_wolf'
    const intro = isTrailReading ? night.trail_group : RESULT_INTROS[result.kind]
    return (
      <div className="rounded-2xl border border-line-strong bg-surface-2 px-6 py-10 text-center">
        <p className="text-xl text-balance">{format(intro, { name, names: names.join(', ') })}</p>
        <p className="mt-2 font-display text-5xl font-extrabold leading-tight text-balance wrap-anywhere">{getResultText(result) ?? name}</p>
        {isTrailReading && !result.found && <p className="mt-3 text-base text-text-2">{night.trail_lost}</p>}
      </div>
    )
  }
  if (turn.kind === 'witch') {
    const nameOf = (id: string) => getPlayer(state, id).name
    return (
      <div className="space-y-1 text-xl font-semibold">
        {action.save !== undefined && <p>{night.save}: {nameOf(action.save)}</p>}
        {action.poison !== undefined && <p>{night.poison}: {nameOf(action.poison)}</p>}
      </div>
    )
  }
  return (
    <>
      <p className="text-xl font-semibold">{format(getChosenText(state, turn, action), { name: action.convert ? name : names.join(', ') })}</p>
      {action.convert && names.length > 1 && (
        <p className="text-xl font-semibold">{format(night.biting, { name: names.slice(1).join(', ') })}</p>
      )}
      {action.extraBite !== undefined && (
        <p className="text-xl font-semibold">{format(night.extra_biting, { name: getPlayer(state, action.extraBite).name })}</p>
      )}
      {turn.id === 'cupid' && <p className="text-base text-text-2">{night.cupid_hint}</p>}
    </>
  )
}

const RESULT_INTROS: Record<TurnResult['kind'], string> = {
  side: uiText.night.result,
  role: uiText.night.result,
  same_side: uiText.night.pair,
  has_wolf: uiText.night.around,
  wolf_name: uiText.night.one_wolf,
  aura: uiText.night.aura_intro,
}

function getChosenText(state: GameState, turn: NightTurn, action: TurnAction): string {
  const { night } = uiText
  const [targetId] = action.targetIds
  if (turn.id === 'gambler' && targetId !== undefined) return isGamblerRight(state, targetId) ? night.gambler_hit : night.gambler_miss
  if (action.convert) return night.converting
  if (turn.id === 'stand_in') return night.stand_in_chosen
  if (turn.id === 'silver_wolf') return night.silver_wolf_chosen
  if (turn.id === 'arsonist') return night.doused_chosen
  return turn.id === 'wolf_pack' ? night.biting : night.chosen
}
