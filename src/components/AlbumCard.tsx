import { getCardSide } from '../content/cardSide.ts'
import { getRoleArt } from '../content/roleArt.ts'
import { getRoleText } from '../content/roles.ts'
import type { RoleId } from '../core/roles/roleIds.ts'

export function AlbumCard({ roleId, onOpen }: { roleId: RoleId; onOpen: () => void }) {
  const { name } = getRoleText(roleId)
  const art = getRoleArt(roleId)
  const side = getCardSide(roleId)

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      className="@container flex aspect-[2/3] w-full min-w-0 flex-col rounded-2xl bg-card p-1 text-center hover:bg-surface-2"
      onClick={onOpen}
    >
      <span className="flex w-full min-h-0 flex-1 flex-col items-center rounded-xl border-2 border-card-line px-1 pt-2 pb-2">
        <span className="flex min-h-0 w-full flex-1 items-center justify-center">
          {art && <img src={art} alt="" width={160} height={160} loading="lazy" decoding="async" className="max-h-full w-[74%] object-contain" />}
        </span>
        <span className="mt-1 font-display text-[clamp(0.875rem,11cqw,1.5rem)] leading-tight font-extrabold text-balance">{name}</span>
        <span className={`mt-1 text-sm leading-tight font-bold ${side.className}`}>{side.label}</span>
      </span>
    </button>
  )
}
