import guide from '../../content/guide.yaml'

const GUIDE_ORDER = ['overview', 'modes', 'night', 'day', 'win'] as const

const sections = guide as Record<(typeof GUIDE_ORDER)[number], { title: string } & Record<string, string>>

export const guideSections = GUIDE_ORDER.map((id) => {
  const { title, ...paragraphs } = sections[id]
  return { id, title, paragraphs: Object.values(paragraphs) }
})
