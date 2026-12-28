import { RoleRow } from '../../components/RoleRow.tsx'
import { RolesByFaction } from '../../components/RolesByFaction.tsx'
import { Stepper } from '../../components/Stepper.tsx'
import { format } from '../../content/format.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import type { RoleId } from '../../core/roles/roleIds.ts'
import { getMaxCount, SELECTABLE_ROLE_IDS } from '../../core/setup.ts'
import type { GameDraft } from './useGameDraft.ts'

export function RolesStep({ draft }: { draft: GameDraft }) {
  const { setup, common } = uiText
  const { players, roleTotal } = draft
  const missing = players.length - roleTotal

  function renderRole(roleId: RoleId) {
    const count = draft.roleCounts[roleId] ?? 0
    const { name } = getRoleText(roleId)
    return (
      <RoleRow key={roleId} roleId={roleId}>
        <Stepper
          value={String(count)}
          decreaseLabel={format(common.decrease, { name })}
          increaseLabel={format(common.increase, { name })}
          canDecrease={count > 0}
          canIncrease={count < getMaxCount(roleId)}
          onChange={(step) => draft.changeRole(roleId, step)}
        />
      </RoleRow>
    )
  }

  return (
    <section>
      <h2 className="text-lg font-bold">{setup.roles_heading}</h2>
      <p className="mt-1 mb-4 text-sm text-text-2">
        {format(setup.roles_total, { count: roleTotal, total: players.length })}
        {missing > 0 && draft.mode === 'with-card' && `. ${format(setup.roles_filled, { count: missing })}`}
      </p>
      <RolesByFaction roleIds={SELECTABLE_ROLE_IDS} renderRole={renderRole} />
    </section>
  )
}
