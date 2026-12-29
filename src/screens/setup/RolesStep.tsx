import { RolesByFaction } from '../../components/RolesByFaction.tsx'
import { uiText } from '../../content/ui.ts'
import { SELECTABLE_ROLE_IDS } from '../../core/setup.ts'
import { RolePickerRow } from './RolePickerRow.tsx'
import type { GameDraft } from './useGameDraft.ts'

export function RolesStep({ draft }: { draft: GameDraft }) {
  const { setup } = uiText
  return (
    <section>
      <h2 className="mb-4 text-lg font-bold">{setup.roles_heading}</h2>
      <RolesByFaction roleIds={SELECTABLE_ROLE_IDS} renderRole={(id) => <RolePickerRow key={id} roleId={id} draft={draft} />} />
    </section>
  )
}
