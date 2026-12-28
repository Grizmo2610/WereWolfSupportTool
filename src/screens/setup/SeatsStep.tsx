import { SeatArranger } from '../../components/SeatArranger.tsx'
import { uiText } from '../../content/ui.ts'
import type { GameDraft } from './useGameDraft.ts'

export function SeatsStep({ draft }: { draft: GameDraft }) {
  const { seats } = uiText
  const byId = new Map(draft.players.map((player) => [player.id, player]))

  return (
    <section aria-labelledby="setup-seats-heading">
      <h2 id="setup-seats-heading" className="mb-2 text-xl font-bold">{seats.heading}</h2>
      <p className="mb-4 text-text-2">{seats.reminder}</p>
      <SeatArranger
        players={draft.players.map(({ id, name }) => ({ id, name: name.trim(), isAlive: true }))}
        onChange={(order) => draft.orderPlayers(order.map((id) => byId.get(id)!))}
      />
    </section>
  )
}
