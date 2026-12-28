import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { canUsePotion, getActors, getInvalidReason, getWolfTarget, isActionComplete, POTION_POISON, POTION_SAVE } from '../../core/night.ts'
import { getPlayer } from '../../core/players.ts'
import type { NightTurn } from '../../core/types.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { PlayerPicker } from './PlayerPicker.tsx'
import { StickyActions } from './StickyActions.tsx'

type Potion = 'save' | 'poison'
type Choices = Partial<Record<Potion, string>>

const POTIONS: { id: Potion; ability: string; activeClass: string }[] = [
  { id: 'save', ability: POTION_SAVE, activeClass: 'border-success text-success' },
  { id: 'poison', ability: POTION_POISON, activeClass: 'border-danger text-danger' },
]

export function WitchPanel({ turn }: { turn: NightTurn }) {
  const { night, common, invalid } = uiText
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const [witch] = getActors(state, turn)
  const usable = POTIONS.filter((potion) => witch && canUsePotion(witch, potion.ability))
  const [potion, setPotion] = useState<Potion>(usable[0]?.id ?? 'save')
  const [choices, setChoices] = useState<Choices>({})
  const { witch_two_potions: canUseBoth, witch_sees_victim: seesVictim } = state.setup.options
  const actorIds = witch ? [witch.id] : []
  const targetIds = Object.values(choices)

  function choose(id: string) {
    const next: Choices = canUseBoth ? { ...choices } : {}
    if (choices[potion] === id) delete next[potion]
    else next[potion] = id
    setChoices(next)
  }

  return (
    <>
      {seesVictim && <VictimNote />}
      <div className="mb-4 grid grid-cols-2 gap-3">
        {POTIONS.map(({ id, activeClass }) => {
          const available = usable.some((item) => item.id === id)
          const chosen = choices[id]
          return (
            <button
              key={id}
              type="button"
              aria-pressed={potion === id}
              disabled={!available}
              onClick={() => setPotion(id)}
              className={`min-h-16 rounded-xl border-2 bg-surface-2 px-3 py-2 disabled:text-text-2/60 ${potion === id ? activeClass : 'border-line'}`}
            >
              <span className="block text-lg font-bold">{night[id]}</span>
              <span className="block text-xs text-text-2">
                {chosen ? getPlayer(state, chosen).name : available ? night.potion_left : night.potion_empty}
              </span>
            </button>
          )
        })}
      </div>
      <PlayerPicker
        selectedIds={choices[potion] === undefined ? [] : [choices[potion]]}
        getProblem={(player) => {
          const reason = getInvalidReason(state, turn, player.id)
          return reason && invalid[reason]
        }}
        onSelect={choose}
      />
      <StickyActions>
        <Button tone="secondary" onClick={() => dispatch({ type: 'skip_action', actorIds, data: { turn: turn.id } })}>
          {night.skip}
        </Button>
        <Button
          disabled={!isActionComplete(state, turn, { targetIds, ...choices })}
          onClick={() => dispatch({ type: 'night_action', actorIds, targetIds, data: { turn: turn.id, ...choices } })}
        >
          {common.confirm}
        </Button>
      </StickyActions>
    </>
  )
}

function VictimNote() {
  const { state } = useGame()
  const victimId = getWolfTarget(state)
  const text = victimId === undefined
    ? uiText.night.no_victim
    : format(uiText.night.victim, { name: getPlayer(state, victimId).name })
  return <p className="mb-4 rounded-xl border border-danger/50 bg-danger/10 px-4 py-3 text-base font-semibold">{text}</p>
}
