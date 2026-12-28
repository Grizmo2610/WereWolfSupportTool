import type { ReactNode } from 'react'

import { getRoleArt } from '../content/roleArt.ts'
import { getRoleText } from '../content/roles.ts'
import type { RoleId } from '../core/roles/roleIds.ts'

interface RoleRowProps {
  roleId: RoleId
  children?: ReactNode
  aside?: ReactNode
  details?: ReactNode
}

export function RoleRow({ roleId, children, aside, details }: RoleRowProps) {
  const { name, short } = getRoleText(roleId)
  const art = getRoleArt(roleId)

  return (
    <div className="rounded-xl border border-line bg-surface-2 p-3">
      <div className="flex items-start gap-3">
        <span className="size-12 shrink-0 rounded-lg bg-card p-1">
          {art && <img src={art} alt="" className="size-full object-contain" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="min-w-0 flex-[1_1_5rem] font-semibold">{name}</span>
            {children}
          </div>
          <div className="mt-1 flex items-start justify-between gap-3">
            <p className="text-xs text-text-2">{short}</p>
            {aside}
          </div>
        </div>
      </div>
      {details}
    </div>
  )
}
