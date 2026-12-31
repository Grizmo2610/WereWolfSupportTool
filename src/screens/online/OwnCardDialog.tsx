import { useEffect, useEffectEvent, useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { RoleCardFace } from '../../components/RoleCardFace.tsx'
import { RoleDetail } from '../../components/RoleDetail.tsx'
import { uiText } from '../../content/ui.ts'
import type { OwnView } from '../../core/online/types.ts'
import type { RuleOptions } from '../../core/options.ts'
import { dropMenuEntry } from '../menu/useMenuHistory.ts'
import { OnlineDialog } from './OnlineDialog.tsx'

export function OwnCardDialog({ own, options, connected, name, onClose }: {
  own: OwnView; options: RuleOptions; connected: boolean; name: (id: string) => string; onClose: () => void
}) {
  const { online_game: text } = uiText
  const [showDetail, setShowDetail] = useState(false)
  const [openedRole] = useState(own.roleId)
  // a new role or a lost connection turns the card down until the next tap
  const isStale = !connected || own.roleId !== openedRole
  const hide = useEffectEvent(() => {
    dropMenuEntry()
    onClose()
  })

  useEffect(() => {
    if (isStale) hide()
  }, [isStale])

  useEffect(() => {
    const onBlur = () => hide()
    const onVisibility = () => {
      if (document.hidden) hide()
    }
    window.addEventListener('blur', onBlur)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('blur', onBlur)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  if (isStale) return null
  const others = (ids: readonly string[]) => ids.filter((id) => id !== own.playerId).map(name).join(', ')
  const facts = [
    ...own.bonds.map(({ kind, ids }) => [text[`bond_${kind}`], others(ids)] as const),
    ...([['marked', own.markedIds], ['recruited', own.recruitedIds], ['doused', own.dousedIds]] as const)
      .flatMap(([label, ids]) => (ids?.length ? [[text[label], ids.map(name).join(', ')] as const] : [])),
  ]
  return (
    <OnlineDialog title={text.own_card} closeLabel={text.hide_card} onClose={onClose}>
      {() => (
        <div className="grid justify-items-center gap-3">
          <div className="w-[min(15rem,40dvh)]"><RoleCardFace roleId={own.roleId} /></div>
          {facts.length > 0 && (
            <ul className="grid gap-1">
              {facts.map(([label, names]) => <li key={label + names} className="wrap-anywhere">{label}: <strong>{names}</strong></li>)}
            </ul>
          )}
          <Button tone="secondary" onClick={() => setShowDetail(true)}>{text.read_card}</Button>
          {showDetail && <RoleDetail roleIds={[own.roleId]} options={options} onClose={() => setShowDetail(false)} />}
        </div>
      )}
    </OnlineDialog>
  )
}
