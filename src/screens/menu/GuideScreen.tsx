import { guideSections } from '../../content/guide.ts'
import { uiText } from '../../content/ui.ts'
import { MenuPage } from './MenuPage.tsx'

export function GuideScreen() {
  return (
    <MenuPage title={uiText.menu.guide}>
      <div className="space-y-3">
        {guideSections.map(({ id, title, paragraphs }) => (
          <details key={id} open={id === 'overview'} className="control-panel rounded-xl border">
            <summary className="min-h-12 cursor-pointer rounded-xl px-4 py-3 font-semibold">{title}</summary>
            <div className="space-y-3 px-4 pt-1 pb-4 text-base text-text-2">
              {paragraphs.map((text) => <p key={text}>{text}</p>)}
            </div>
          </details>
        ))}
      </div>
    </MenuPage>
  )
}
