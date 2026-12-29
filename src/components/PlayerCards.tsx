import { useId, useState } from 'react'

import { getRoleText, type CardId } from '../content/roles.ts'
import { uiText } from '../content/ui.ts'
import type { RuleOptions } from '../core/options.ts'
import { Button } from './Button.tsx'
import { CardBack } from './CardBack.tsx'
import { FlipCard } from './FlipCard.tsx'
import { RoleCardFace } from './RoleCardFace.tsx'
import { RoleDetail } from './RoleDetail.tsx'
import { useCardReveal } from './useCardReveal.ts'
import './PlayerCards.css'

interface PlayerCardsProps {
  roleIds: readonly CardId[]
  options: RuleOptions
  doneLabel: string
  onDone: () => void
}

export function PlayerCards(props: PlayerCardsProps) {
  return <PlayerCardView key={props.roleIds.join(',')} {...props} />
}

function PlayerCardView({ roleIds, options, doneLabel, onDone }: PlayerCardsProps) {
  const { stage, heldIndex, hideAtOnce, seenCards, actionsLocked, getHoldHandlers, canAct } = useCardReveal()
  const [detailsOpen, setDetailsOpen] = useState(false)
  const heldRole = heldIndex === null ? undefined : roleIds[heldIndex]
  const allSeen = roleIds.length > 0 && seenCards.size === roleIds.length
  const { hold, details } = uiText.player_cards

  return (
    <section className="mx-auto grid w-full max-w-3xl grid-cols-1 justify-items-center gap-3">
      <div
        ref={stage}
        className="player-card-stage w-full touch-none overscroll-none select-none [-webkit-touch-callout:none]"
        onContextMenu={(event) => event.preventDefault()}
      >
        <div className="player-card-deck flex min-w-0 justify-center gap-2 sm:gap-3">
          {roleIds.map((roleId, index) => (
            <RevealCard key={index} roleId={roleId} open={index === heldIndex} hideAtOnce={hideAtOnce} {...getHoldHandlers(index)} />
          ))}
        </div>
        <div className="player-card-description self-center text-sm leading-snug text-text-2">
          {heldRole && <p>{getRoleText(heldRole).short}</p>}
        </div>
      </div>
      <div className="grid min-h-12 w-full max-w-md grid-cols-2 items-stretch gap-2">
        {heldIndex === null && (allSeen ? (
          <>
            <Button tone="secondary" className="px-2! py-2!" disabled={actionsLocked} onClick={() => {
              if (canAct()) setDetailsOpen(true)
            }}>{details}</Button>
            <Button tone="secondary" className="px-2! py-2!" disabled={actionsLocked} onClick={() => {
              if (canAct()) onDone()
            }}>{doneLabel}</Button>
          </>
        ) : <p className="col-span-2 self-center text-center text-base text-text-2">{hold}</p>)}
      </div>
      {detailsOpen && <RoleDetail roleIds={roleIds} options={options} onClose={() => setDetailsOpen(false)} />}
    </section>
  )
}

type HoldHandlers = ReturnType<ReturnType<typeof useCardReveal>['getHoldHandlers']>

function RevealCard({ roleId, open, hideAtOnce, ...handlers }: {
  roleId: CardId
  open: boolean
  hideAtOnce: boolean
} & HoldHandlers) {
  const faceId = useId()

  return (
    <div className="player-card-slot relative aspect-[2/3] min-w-0 shrink basis-auto rounded-2xl">
      <div className="pointer-events-none absolute inset-0">
        <FlipCard open={open} hideAtOnce={hideAtOnce} faceId={faceId} back={<CardBack />} face={<RoleCardFace roleId={roleId} />} />
      </div>
      <button
        type="button"
        aria-label={uiText.player_cards.hold}
        aria-describedby={open ? faceId : undefined}
        className="absolute inset-0 min-h-12 min-w-12 cursor-pointer rounded-2xl"
        {...handlers}
      />
    </div>
  )
}
