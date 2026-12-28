import { RolesByFaction } from '../../components/RolesByFaction.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { SELECTABLE_ROLE_IDS } from '../../core/setup.ts'
import { RolePickerRow } from './RolePickerRow.tsx'
import type { GameDraft } from './useGameDraft.ts'

export function RolesStep({ draft }: { draft: GameDraft }) {
  const { setup } = uiText
  const { players, roleTotal } = draft
  const missing = players.length - roleTotal

  return (
    <section>
      <h2 className="text-lg font-bold">{setup.roles_heading}</h2>
      <p className="mt-1 mb-4 text-sm text-text-2">
        {format(setup.roles_total, { count: roleTotal, total: players.length })}
        {missing > 0 && draft.mode === 'with-card' && `. ${format(setup.roles_filled, { count: missing })}`}
      </p>
      <RolesByFaction roleIds={SELECTABLE_ROLE_IDS} renderRole={(id) => <RolePickerRow key={id} roleId={id} draft={draft} />} />
    </section>
  )
}
