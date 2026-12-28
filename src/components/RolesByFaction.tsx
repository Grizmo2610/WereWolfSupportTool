import type { ReactNode } from 'react'

import { uiText } from '../content/ui.ts'
import { getFaction, type Faction, type RoleId } from '../core/roles/roleIds.ts'

const FACTIONS: readonly Faction[] = ['village', 'wolf', 'neutral']
const HEADING_CLASSES: Record<Faction, string> = {
  village: 'text-village',
  wolf: 'text-wolf',
  neutral: 'text-neutral',
}

interface RolesByFactionProps {
  roleIds: readonly RoleId[]
  renderRole: (roleId: RoleId) => ReactNode
}

export function RolesByFaction({ roleIds, renderRole }: RolesByFactionProps) {
  const groups = FACTIONS.map((faction) => ({ faction, roles: roleIds.filter((id) => getFaction(id) === faction) }))

  return (
    <div className="space-y-6">
      {groups.filter(({ roles }) => roles.length > 0).map(({ faction, roles }) => (
        <section key={faction}>
          <h3 className={`mb-2 text-base font-bold ${HEADING_CLASSES[faction]}`}>{uiText.factions[faction]}</h3>
          <div className="space-y-2">{roles.map(renderRole)}</div>
        </section>
      ))}
    </div>
  )
}
