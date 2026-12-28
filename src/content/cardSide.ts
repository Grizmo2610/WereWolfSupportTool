import { getFaction, type Faction } from '../core/roles/roleIds.ts'
import type { CardId } from './roles.ts'
import { uiText } from './ui.ts'

const SIDE_CLASSES: Record<Faction | 'couple', string> = {
  village: 'text-village',
  wolf: 'text-wolf',
  neutral: 'text-neutral',
  couple: 'text-neutral',
}

export function getCardSide(cardId: CardId): { label: string; className: string } {
  const side = cardId === 'couple' ? 'couple' : getFaction(cardId)
  return { label: uiText.factions[side], className: SIDE_CLASSES[side] }
}
