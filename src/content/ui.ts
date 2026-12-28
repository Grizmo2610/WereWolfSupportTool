import ui from '../../content/ui.yaml'

import type { Faction } from '../core/roles/roleIds.ts'

interface UiText {
  app: { title: string; tagline: string }
  home: { new_game: string; continue_game: string; history: string; no_active_game: string }
  factions: Record<Faction, string>
  common: { confirm: string; cancel: string; close: string }
  handover: { host_hold: string }
}

export const uiText = ui as UiText
