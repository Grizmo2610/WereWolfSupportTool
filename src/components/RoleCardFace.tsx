import { getRoleArt } from '../content/roleArt.ts'
import { getRoleText } from '../content/roles.ts'
import { uiText } from '../content/ui.ts'
import { getFaction, type Faction, type RoleId } from '../core/roles/roleIds.ts'

const FACTION_CLASSES: Record<Faction, string> = {
  village: 'text-village',
  wolf: 'text-wolf',
  neutral: 'text-neutral',
}

export function RoleCardFace({ roleId }: { roleId: RoleId }) {
  const text = getRoleText(roleId)
  const art = getRoleArt(roleId)
  const faction = getFaction(roleId)

  return (
    <article className="@container relative aspect-[2/3] w-full rounded-2xl bg-card p-[3%]">
      <div className="flex h-full flex-col items-center rounded-xl border-2 border-card-line px-[5%] pt-[8%] pb-[5%] text-center">
        <div className="flex min-h-0 w-full flex-1 items-center justify-center">
          {art && <img src={art} alt="" className="max-h-full w-[74%] object-contain" />}
        </div>
        <h3 className="mt-[4%] font-display text-[clamp(1.375rem,11cqw,2.75rem)] leading-tight font-extrabold text-balance">
          {text.name}
        </h3>
        <p className={`mt-1 font-display text-[clamp(0.875rem,5.5cqw,1.375rem)] font-bold ${FACTION_CLASSES[faction]}`}>
          {uiText.factions[faction]}
        </p>
        <p className="mt-[3%] text-[clamp(0.875rem,4.6cqw,1.125rem)] line-clamp-3 leading-snug text-pretty text-text-2">
          {text.short}
        </p>
      </div>
    </article>
  )
}
