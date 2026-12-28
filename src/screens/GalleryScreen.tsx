import { LazyMotion } from 'motion/react'
import { useState } from 'react'

import { Button } from '../components/Button.tsx'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { GameRoles } from '../components/GameRoles.tsx'
import { HoldButton } from '../components/HoldButton.tsx'
import { Page } from '../components/Page.tsx'
import { PlayerCards } from '../components/PlayerCards.tsx'
import { RoleCardFace } from '../components/RoleCardFace.tsx'
import { format } from '../content/format.ts'
import { getRoleText } from '../content/roles.ts'
import { uiText } from '../content/ui.ts'
import { DEFAULT_RULE_OPTIONS } from '../core/options.ts'
import { HIDDEN_ROLE_IDS, ROLE_IDS } from '../core/roles/roleIds.ts'

const SINGLE_CARD_ROLES = ['villager', 'werewolf'] as const
const PAIR_ROLES = ['villager', 'werewolf'] as const
const GALLERY_ROLES = ROLE_IDS.filter((id) => !HIDDEN_ROLE_IDS.has(id))
const loadMotionFeatures = () => import('../motionFeatures.ts').then((module) => module.default)

type Demo = (typeof SINGLE_CARD_ROLES)[number] | 'pair' | 'list'

export function GalleryScreen() {
  const [confirming, setConfirming] = useState(false)
  const [holdCount, setHoldCount] = useState(0)
  const [demo, setDemo] = useState<Demo | null>(null)
  const [guardSelf, setGuardSelf] = useState(DEFAULT_RULE_OPTIONS.guard_self)

  if (demo === 'list') {
    return (
      <Page>
        <div className="mb-4 flex flex-wrap gap-3">
          <Button tone="secondary" onClick={() => setDemo(null)}>{uiText.common.back}</Button>
          <label className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-line px-3 text-base">
            <input type="checkbox" checked={guardSelf} onChange={(event) => setGuardSelf(event.target.checked)} className="size-5 accent-primary" />
            {uiText.rules.guard_self}
          </label>
        </div>
        <h1 className="mb-5 font-display text-2xl font-extrabold">{uiText.host.roles_in_game}</h1>
        <GameRoles roleIds={GALLERY_ROLES} options={{ ...DEFAULT_RULE_OPTIONS, guard_self: guardSelf }} />
      </Page>
    )
  }

  if (demo) {
    return (
      <LazyMotion features={loadMotionFeatures} strict>
        <main className="pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
          <PlayerCards
            roleIds={demo === 'pair' ? PAIR_ROLES : [demo]}
            options={DEFAULT_RULE_OPTIONS}
            doneLabel={demo === 'pair' ? uiText.handover.done : uiText.handover.pass_on}
            onDone={() => setDemo(null)}
          />
        </main>
      </LazyMotion>
    )
  }

  return (
    <Page footer={<HoldButton label={`${uiText.handover.host_hold} (${holdCount})`} onHold={() => setHoldCount((count) => count + 1)} />}>
      <div className="mb-6 flex flex-wrap gap-3">
        {SINGLE_CARD_ROLES.map((roleId) => (
          <Button key={roleId} tone="secondary" onClick={() => setDemo(roleId)}>
            {format(uiText.gallery.single_card, { role: getRoleText(roleId).name })}
          </Button>
        ))}
        <Button tone="secondary" onClick={() => setDemo('pair')}>{uiText.gallery.two_cards}</Button>
        <Button tone="secondary" onClick={() => setDemo('list')}>{uiText.host.roles_in_game}</Button>
      </div>
      <p className="max-w-2xl text-narration text-balance">{getRoleText('seer').wake}</p>
      <div className="my-6 flex flex-wrap gap-3">
        <Button onClick={() => setConfirming(true)}>{uiText.common.confirm}</Button>
        <Button tone="secondary">{uiText.common.close}</Button>
        <Button tone="danger">{uiText.common.cancel}</Button>
        <Button disabled>{uiText.home.new_game}</Button>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4">
        {GALLERY_ROLES.map((roleId) => <RoleCardFace key={roleId} roleId={roleId} />)}
      </div>
      {confirming && (
        <ConfirmDialog
          title={uiText.common.confirm}
          message={getRoleText('villager').short}
          onConfirm={() => setConfirming(false)}
          onCancel={() => setConfirming(false)}
        />
      )}
    </Page>
  )
}
