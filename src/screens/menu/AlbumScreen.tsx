import { useState } from 'react'

import { AlbumCard } from '../../components/AlbumCard.tsx'
import { RoleDetail } from '../../components/RoleDetail.tsx'
import { getCardSide } from '../../content/cardSide.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import { getFaction, type RoleId } from '../../core/roles/roleIds.ts'
import { SELECTABLE_ROLE_IDS } from '../../core/setup.ts'
import { MenuPage } from './MenuPage.tsx'

const FACTIONS = ['village', 'wolf', 'neutral'] as const

function normalizeName(name: string) {
  return name.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
}

const cards = SELECTABLE_ROLE_IDS.map((id) => ({ id, name: normalizeName(getRoleText(id).name), faction: getFaction(id) }))

export function AlbumScreen() {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<RoleId | null>(null)
  const closeDetail = () => setSelected(null)
  const matching = cards.filter(({ name }) => name.includes(normalizeName(query)))

  return (
    <MenuPage title={uiText.menu.album} wide closeDetail={selected ? closeDetail : undefined}>
      <label className="mb-6 block max-w-md">
        <span className="mb-2 block font-semibold">{uiText.album.search}</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          className="control-surface min-h-12 w-full rounded-xl border px-4 text-base text-text"
        />
      </label>
      {matching.length === 0 && <p role="status" className="control-panel rounded-xl border p-4">{uiText.album.empty}</p>}
      {FACTIONS.map((faction) => {
        const group = matching.filter((card) => card.faction === faction)
        const firstCard = group[0]
        if (!firstCard) return null
        const side = getCardSide(firstCard.id)

        return (
          <section key={faction} className="mb-8" aria-labelledby={`album-${faction}`}>
            <h2 id={`album-${faction}`} className={`mb-3 rounded-lg bg-surface px-3 py-2 text-lg font-bold ${side.className}`}>{side.label}</h2>
            <div className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
              {group.map(({ id }) => <AlbumCard key={id} roleId={id} onOpen={() => setSelected(id)} />)}
            </div>
          </section>
        )
      })}
      {selected && <RoleDetail roleIds={[selected]} onClose={closeDetail} />}
    </MenuPage>
  )
}
