import { useState } from 'react'

import { getRoleArt } from '../content/roleArt.ts'
import { getRoleText } from '../content/roles.ts'
import { uiText } from '../content/ui.ts'
import type { RuleOptions } from '../core/options.ts'
import type { RoleId } from '../core/roles/roleIds.ts'
import type { RoleCounts } from '../core/types.ts'
import { RoleDetail } from './RoleDetail.tsx'
import { RolesByFaction } from './RolesByFaction.tsx'

interface GameRolesProps {
  roleIds: readonly RoleId[]
  options: RuleOptions
  // how many copies of each card the game was set up with
  counts?: RoleCounts
}

export function GameRoles({ roleIds, options, counts }: GameRolesProps) {
  const [selected, setSelected] = useState<RoleId | null>(null)

  return (
    <section aria-label={uiText.host.roles_in_game}>
      <RolesByFaction
        roleIds={[...new Set(roleIds)]}
        renderRole={(roleId) => <GameRoleRow key={roleId} roleId={roleId} count={counts?.[roleId]} onOpen={() => setSelected(roleId)} />}
      />
      {selected && <RoleDetail roleIds={[selected]} options={options} onClose={() => setSelected(null)} />}
    </section>
  )
}

function GameRoleRow({ roleId, count, onOpen }: { roleId: RoleId; count?: number; onOpen: () => void }) {
  const { name, short } = getRoleText(roleId)
  const art = getRoleArt(roleId)

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-2 p-3 text-left hover:border-line-strong hover:bg-elevated"
    >
      {art && <img src={art} alt="" width={48} height={48} loading="lazy" className="size-12 shrink-0 rounded-lg bg-card p-1 object-contain" />}
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold">{name}{count !== undefined && <span className="text-text-2"> ×{count}</span>}</span>
        <span className="mt-1 block text-sm text-text-2">{short}</span>
      </span>
      <span aria-hidden="true" className="text-xl text-text-2">&rsaquo;</span>
    </button>
  )
}
