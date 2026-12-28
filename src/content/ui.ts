import ui from '../../content/ui.yaml'
import type { TextOf, UI_SCHEMA } from './schema.ts'

export const uiText = ui as TextOf<typeof UI_SCHEMA>
