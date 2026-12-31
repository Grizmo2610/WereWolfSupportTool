import { useEffect, useState } from 'react'

import { GameRoles } from '../../components/GameRoles.tsx'
import { VillageScene } from '../../components/VillageScene.tsx'
import { uiText } from '../../content/ui.ts'
import { lockHandover } from '../../core/handover.ts'
import { ROLE_IDS } from '../../core/roles/roleIds.ts'
import type { Handover } from '../../core/types.ts'
import { usePrivateScreen } from '../../platform/usePrivateScreen.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { useGame } from '../../store/useGame.ts'
import { SettingsButton } from '../menu/SettingsButton.tsx'
import { DealScreen } from './DealScreen.tsx'
import { HandoverMessage } from './HandoverMessage.tsx'
import { HostReturnButton } from './HostReturnButton.tsx'
import { NewRoleScreen } from './NewRoleScreen.tsx'
import { ReviewScreen } from './ReviewScreen.tsx'
import { useBackGuard } from './useBackGuard.ts'

export function PlayerScreen({ handover }: { handover: Handover }) {
  const amend = useGameStore((store) => store.amend)
  const [locks, setLocks] = useState(0)
  const playerId = 'playerId' in handover ? handover.playerId : ''

  function lockCards() {
    setLocks((count) => count + 1)
    amend({ handover: lockHandover(handover) })
  }

  usePrivateScreen(true, lockCards)
  useBackGuard(lockCards)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [handover.screen, playerId])

  return (
    <main className="relative isolate bg-surface">
      <VillageScene />
      <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-8">
        {/* on a phone held sideways the card needs the whole height */}
        <SettingsButton key={locks} keepHistory className="z-10 mb-3 ml-auto [@media(max-height:500px)]:absolute [@media(max-height:500px)]:right-[max(1rem,env(safe-area-inset-right))]" />
        <CurrentScreen key={`${handover.screen}-${playerId}-${locks}`} handover={handover} />
      </div>
    </main>
  )
}

function CurrentScreen({ handover }: { handover: Handover }) {
  const { game } = useGame()
  const { handover: text, host } = uiText

  switch (handover.screen) {
    case 'deal':
      return <DealScreen playerId={handover.playerId} />
    case 'review':
      return <ReviewScreen />
    case 'roles':
      return (
        <section className="flex flex-1 flex-col">
          <h1 className="mb-5 font-display text-3xl font-extrabold">{host.roles_in_game}</h1>
          <GameRoles roleIds={ROLE_IDS.filter((id) => (game.roleCounts[id] ?? 0) > 0)} counts={game.roleCounts} options={game.options} />
          <HostReturnButton />
        </section>
      )
    case 'new_role':
      return <NewRoleScreen playerId={handover.playerId} />
    case 'return':
      return (
        <HandoverMessage label={text.return_to} name={text.host}>
          <HostReturnButton />
        </HandoverMessage>
      )
  }
}
