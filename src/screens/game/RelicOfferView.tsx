import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { getPlayer } from '../../core/players.ts'
import type { RelicOffer } from '../../core/types.ts'
import { usePrivateScreen } from '../../platform/usePrivateScreen.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { Narration } from './Narration.tsx'
import { CloseEyesGate } from './RoleNoticeView.tsx'
import { StickyActions } from './StickyActions.tsx'

export function RelicOfferView({ offer, closeEyes }: { offer: RelicOffer; closeEyes: boolean }) {
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const [revealed, setRevealed] = useState(!closeEyes)
  const [selected, setSelected] = useState<string | null>(null)
  usePrivateScreen(revealed, () => {
    setSelected(null)
    setRevealed(false)
  })

  if (!revealed) {
    return <CloseEyesGate round={state.round} showPrompt={closeEyes} onNext={() => setRevealed(true)} />
  }

  const { playerId, candidates } = offer
  const { name, wake } = getRoleText('relic_keeper')
  const fake = candidates.length === 0

  return (
    <section>
      <header className="mb-5">
        <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-3xl font-extrabold">
          {name}
          {fake && (
            <span className="rounded-lg border border-warning px-2 py-0.5 font-sans text-sm font-semibold text-warning">
              {uiText.night.fake}
            </span>
          )}
        </h1>
      </header>
      {wake && <Narration text={wake} />}
      {playerId !== null && (
        <p className={`flex items-center gap-3 rounded-xl border border-line bg-surface-2 px-3 py-2 ${fake ? 'mt-6' : 'mt-3'}`}>
          <span className="shrink-0 rounded-md bg-elevated px-2 py-1 text-xs font-semibold text-text-2">
            {format(uiText.common.seat, { seat: state.seatOrder.indexOf(playerId) + 1 })}
          </span>
          <span className="min-w-0 font-bold wrap-anywhere">{getPlayer(state, playerId).name}</span>
        </p>
      )}
      {fake ? (
        <p className="mt-5 text-lg text-text-2">{playerId === null ? uiText.night.fake_hint : uiText.relic.empty_hint}</p>
      ) : (
        <>
          <fieldset className="mt-2 grid min-w-0 gap-2 sm:grid-cols-2">
            <legend className="sr-only">{uiText.relic.choices}</legend>
            {candidates.map(({ fromId, roleId }) => (
              <label key={fromId} className="flex min-h-12 min-w-0 cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-2 px-3 py-2 hover:bg-elevated has-checked:border-primary">
                <input
                  type="radio"
                  name="relic-candidate"
                  value={fromId}
                  checked={selected === fromId}
                  onChange={() => setSelected(fromId)}
                  className="size-5 shrink-0 accent-primary"
                />
                <span className="min-w-0 wrap-anywhere">
                  <span className="block font-bold">{getPlayer(state, fromId).name}</span>
                  <span className="block text-sm text-text-2">{getRoleText(roleId).name}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <p className="mt-3 text-base text-text-2">{uiText.relic.silent_hint}</p>
        </>
      )}
      <StickyActions>
        <Button tone={fake ? 'primary' : 'secondary'} className={fake ? 'col-span-2' : ''} onClick={() => dispatch({ type: 'relic_skip' })}>
          {uiText.night.skip}
        </Button>
        {!fake && (
          <Button disabled={selected === null} onClick={() => {
            if (selected !== null) dispatch({ type: 'relic_take', targetIds: [selected] })
          }}>
            {uiText.relic.take}
          </Button>
        )}
      </StickyActions>
    </section>
  )
}

export function RelicSleepView({ onNext }: { onNext: () => void }) {
  const { name, sleep } = getRoleText('relic_keeper')

  return (
    <section>
      <h1 className="mb-5 font-display text-3xl font-extrabold">{name}</h1>
      {sleep && <Narration text={sleep} />}
      <StickyActions>
        <Button className="col-span-2" onClick={onNext}>{uiText.common.next}</Button>
      </StickyActions>
    </section>
  )
}
