import type { ReactNode } from 'react'

import { getRoleArt } from '../content/roleArt.ts'
import { getRoleText } from '../content/roles.ts'
import type { RoleId } from '../core/roles/roleIds.ts'

export function RoleRow({ roleId, children }: { roleId: RoleId; children?: ReactNode }) {
  const { name, short } = getRoleText(roleId)
  const art = getRoleArt(roleId)

  return (
    <div className="flex items-start gap-3 rounded-xl border border-line bg-surface-2 p-3">
      <span className="size-12 shrink-0 rounded-lg bg-card p-1">
        {art && <img src={art} alt="" className="size-full object-contain" />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold">{name}</span>
          {children}
        </div>
        <p className="mt-1 text-xs text-text-2">{short}</p>
      </div>
    </div>
  )
}
