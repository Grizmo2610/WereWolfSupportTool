import { useRef } from 'react'

import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { MAX_PLAYERS, MIN_PLAYERS } from '../../core/setup.ts'
import { ModePicker } from './ModePicker.tsx'
import type { GameDraft } from './useGameDraft.ts'

const NAME_MAX_LENGTH = 24

export function PlayersStep({ draft }: { draft: GameDraft }) {
  const { setup, common } = uiText
  const { players } = draft
  const nameInputs = useRef(new Map<string, HTMLInputElement>())

  return (
    <section>
      <ModePicker draft={draft} />
      <h2 className="text-lg font-bold">{setup.names_heading} ({players.length})</h2>
      <p className="mt-1 text-sm text-text-2">{setup.names_hint}</p>
      <ol className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {players.map((player, index) => {
          const seatName = format(common.seat, { seat: index + 1 })
          return (
            <li key={player.id} className="flex items-center gap-2">
              <span className="w-7 shrink-0 text-right text-base font-bold text-text-2">{index + 1}</span>
              <input
                value={player.name}
                maxLength={NAME_MAX_LENGTH}
                autoComplete="off"
                enterKeyHint={index < players.length - 1 ? 'next' : 'done'}
                ref={(input) => {
                  if (input) nameInputs.current.set(player.id, input)
                  else nameInputs.current.delete(player.id)
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
                  event.preventDefault()
                  const next = players[index + 1]
                  if (next) nameInputs.current.get(next.id)?.focus()
                  else event.currentTarget.blur()
                }}
                aria-label={seatName}
                placeholder={setup.name_placeholder}
                onChange={(event) => draft.renamePlayer(player.id, event.target.value)}
                className="min-h-12 min-w-0 flex-1 rounded-xl border border-line-strong bg-surface-2 px-4 text-base placeholder:text-text-2/70"
              />
              <button
                type="button"
                disabled={players.length <= MIN_PLAYERS}
                aria-label={format(setup.remove_player, { name: player.name || seatName })}
                onClick={() => draft.removePlayer(player.id)}
                className="grid size-12 shrink-0 place-items-center rounded-xl text-2xl text-text-2 disabled:opacity-30"
              >
                &times;
              </button>
            </li>
          )
        })}
      </ol>
      <Button tone="secondary" className="mt-4 w-full sm:w-auto" disabled={players.length >= MAX_PLAYERS} onClick={draft.addPlayer}>
        {setup.add_player}
      </Button>
    </section>
  )
}
