import type { CardId } from './roles.ts'

const ART_FILES = import.meta.glob<string>('../../assets/roles/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

// borrowed art for cards that have no drawing yet; a file of their own always wins
const PLACEHOLDER_ART: Partial<Record<CardId, CardId>> = {
  mayor: 'prince',
  aura_seer: 'mystic_seer',
  monk: 'priest',
  old_man: 'villager',
  ghost: 'medium',
  spirit_caller: 'medium',
  scapegoat: 'villager',
  tamer: 'huntress',
  trained_wolf: 'werewolf',
  fang_wolf: 'werewolf',
  traitor: 'villager',
  hoodlum: 'terrorist',
  arsonist: 'solo_killer',
}

export function getRoleArt(cardId: CardId): string | undefined {
  return findArt(cardId) ?? findArt(PLACEHOLDER_ART[cardId])
}

function findArt(cardId: CardId | undefined): string | undefined {
  return ART_FILES[`../../assets/roles/${cardId}.svg`]
}
