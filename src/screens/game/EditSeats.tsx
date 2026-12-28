import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { Drawer } from '../../components/Drawer.tsx'
import { SeatArranger } from '../../components/SeatArranger.tsx'
import { uiText } from '../../content/ui.ts'
import { getPlayer, isInPlay } from '../../core/players.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'

export function EditSeats({ onClose }: { onClose: () => void }) {
  const { state } = useGame()
  const dispatch = useGameStore((store) => store.dispatch)
  const [order, setOrder] = useState(state.seatOrder)
  const changed = order.some((id, index) => id !== state.seatOrder[index])
  const players = order.map((id) => {
    const player = getPlayer(state, id)
    return { id, name: player.name, isAlive: isInPlay(player) }
  })

  function confirm() {
    dispatch({ type: 'reorder_seats', data: { seatOrder: order } })
    onClose()
  }

  return (
    <Drawer
      wide
      title={uiText.host.edit_seats}
      onClose={onClose}
      confirm={<Button className="w-full" disabled={!changed} onClick={confirm}>{uiText.common.confirm}</Button>}
    >
      <SeatArranger players={players} onChange={setOrder} />
    </Drawer>
  )
}
