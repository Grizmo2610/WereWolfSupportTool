import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { format } from '../../content/format.ts'
import { getRoleText } from '../../content/roles.ts'
import { uiText } from '../../content/ui.ts'
import type { RoleId } from '../../core/roles/roleIds.ts'
import { countInDeck } from '../../core/turns.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { PlayerPicker } from './PlayerPicker.tsx'
import { StickyActions } from './StickyActions.tsx'

export function AssignPanel({ roleId }: { roleId: RoleId }) {
  const { night, invalid } = uiText
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const [selected, setSelected] = useState<string[]>([])
  const total = countInDeck(state, roleId)
  const role = getRoleText(roleId).name

  function toggle(id: string) {
    if (selected.includes(id)) setSelected(selected.filter((other) => other !== id))
    else setSelected([...selected, id].slice(-total))
  }

  return (
    <>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="text-base font-bold">{night.assign}</h2>
        <p role="status" className="shrink-0 text-base font-bold text-primary">
          {format(night.assign_count, { role, count: selected.length, total })}
        </p>
      </div>
      <PlayerPicker
        selectedIds={selected}
        getProblem={(player) => (player.roleId === null ? undefined : invalid.assigned)}
        onSelect={toggle}
      />
      <StickyActions>
        <Button
          className="col-span-2"
          disabled={selected.length !== total}
          onClick={() => dispatch({ type: 'assign_role', targetIds: selected, data: { roleId } })}
        >
          {format(night.assign_confirm, { role })}
        </Button>
      </StickyActions>
    </>
  )
}
