import { uiText } from '../../content/ui.ts'
import { MenuPage } from './MenuPage.tsx'
import { SettingsFields } from './SettingsFields.tsx'

export function SettingsScreen() {
  return (
    <MenuPage title={uiText.menu.settings}>
      <SettingsFields />
    </MenuPage>
  )
}
