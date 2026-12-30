import type { CardId } from './roles.ts'

const ART_FILES = import.meta.glob<string>('../../assets/roles/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

export function getRoleArt(cardId: CardId): string | undefined {
  return ART_FILES[`../../assets/roles/${cardId}.svg`]
}
