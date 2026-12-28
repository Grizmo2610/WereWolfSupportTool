import { useState } from 'react'

import { Button } from '../components/Button.tsx'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { HoldButton } from '../components/HoldButton.tsx'
import { Page } from '../components/Page.tsx'
import { RoleCardFace } from '../components/RoleCardFace.tsx'
import { getRoleText } from '../content/roles.ts'
import { uiText } from '../content/ui.ts'
import { HIDDEN_ROLE_IDS, ROLE_IDS } from '../core/roles/roleIds.ts'

export function GalleryScreen() {
  const [confirming, setConfirming] = useState(false)
  const [holdCount, setHoldCount] = useState(0)

  return (
    <Page footer={<HoldButton label={`${uiText.handover.host_hold} (${holdCount})`} onHold={() => setHoldCount((count) => count + 1)} />}>
      <p className="max-w-2xl text-narration text-balance">{getRoleText('seer').wake}</p>
      <div className="my-6 flex flex-wrap gap-3">
        <Button onClick={() => setConfirming(true)}>{uiText.common.confirm}</Button>
        <Button tone="secondary">{uiText.common.close}</Button>
        <Button tone="danger">{uiText.common.cancel}</Button>
        <Button disabled>{uiText.home.new_game}</Button>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4">
        {ROLE_IDS.filter((id) => !HIDDEN_ROLE_IDS.has(id)).map((roleId) => <RoleCardFace key={roleId} roleId={roleId} />)}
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
