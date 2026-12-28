export const UI_SCHEMA = {
  app: ['title', 'tagline'],
  home: ['new_game', 'continue_game', 'history', 'no_active_game'],
  factions: ['village', 'wolf', 'neutral'],
  common: ['confirm', 'cancel', 'close'],
  handover: ['host_hold'],
} as const

type UiSchema = typeof UI_SCHEMA

export type UiText = { [Section in keyof UiSchema]: Record<UiSchema[Section][number], string> }
