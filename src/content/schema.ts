const ROLE_RULE_KEYS = [
  'witch_sees_victim', 'wasted_save_uses_potion', 'witch_two_potions', 'guard_self',
  'seer_sees_neutral', 'wolf_cub_lynch', 'killer_wolf_immune',
] as const

export const UI_SCHEMA = {
  app: ['title', 'tagline', 'save_failed', 'load_failed', 'changed_elsewhere', 'reload', 'update_ready', 'update'],
  home: ['new_game', 'continue_game', 'history', 'no_active_game', 'replace_title', 'replace_message'],
  menu: ['label', 'guide', 'album', 'settings'],
  online: [
    'title', 'return_room', 'loading', 'create_room', 'creating', 'join_room',
    'room_code', 'code_hint', 'saved_rooms', 'browser_hint', 'seat_title', 'name',
    'random_name', 'password', 'password_hint', 'show_password', 'hide_password',
    'avatar', 'avatar_option', 'claim_seat', 'claim_hint', 'lobby', 'copy_code',
    'copy_link', 'share', 'copied_code', 'copied_link', 'copy_failed', 'share_failed',
    'players', 'players_count', 'spectator', 'host_badge', 'offline', 'you',
    'simulated', 'manage', 'manage_member', 'chat', 'chat_empty', 'chat_message',
    'send', 'unread', 'go_to_chat', 'go_to_players', 'edit_profile', 'save_profile',
    'leave', 'leave_confirm', 'sort_seats', 'save_seats', 'transfer_host', 'transfer_confirm',
    'allow_reset', 'reset_confirm', 'renew_reset_code', 'remove_member', 'remove_confirm', 'settings',
    'settings_pending', 'start', 'start_unavailable', 'connecting', 'reconnecting', 'retry',
    'retry_after', 'home', 'retake_seat', 'reset_code', 'reset_code_share', 'use_reset_code', 'new_password', 'reset_and_claim',
  ],
  online_errors: [
    'invalid', 'too_fast', 'stale_game', 'stale_step', 'too_late', 'locked', 'not_member', 'not_host',
    'not_allowed', 'not_available', 'already_seated', 'name_taken', 'room_full', 'spectators_full',
    'game_running', 'wrong_password', 'seat_locked', 'seat_order_outdated', 'unknown_member', 'too_few_players',
    'bad_message', 'room_not_found', 'silent', 'replaced', 'removed', 'left',
    'outdated', 'too_many_attempts', 'room_busy', 'disconnected', 'unavailable', 'bad_code',
    'network', 'too_many_rooms', 'server_error', 'unknown', 'wrong_reset_code', 'unreachable', 'timeout', 'busy',
  ],
  online_events: [
    'member_joined', 'member_left', 'member_removed', 'member_renamed', 'host_changed', 'password_reset_allowed',
    'password_reset_done', 'history_trimmed',
  ],
  album: ['search', 'empty'],
  settings: ['appearance', 'scenery', 'audio', 'sound', 'volume', 'vibration', 'preview', 'language', 'vietnamese'],
  links: ['source', 'report_bug', 'request_feature', 'website', 'version'],
  history: [
    'loading', 'empty', 'players', 'finished', 'back', 'delete', 'delete_title', 'delete_message',
    'deleting', 'read_failed', 'detail_failed', 'delete_failed',
  ],
  factions: ['village', 'wolf', 'neutral', 'couple'],
  common: ['motion', 'confirm', 'cancel', 'close', 'next', 'back', 'seat', 'decrease', 'increase'],
  handover: [
    'host_hold', 'give_to', 'return_to', 'host', 'i_am', 'set_pass', 'set_pass_hint', 'pass_on', 'done', 'review',
    'review_hint', 'enter_pass', 'enter_pass_hint', 'wrong_pass', 'reset_pass', 'host_reset_hold', 'new_pass', 'new_pass_hint',
    'has_pass', 'no_pass',
  ],
  seats: ['heading', 'reminder', 'instructions', 'wrap'],
  setup: [
    'title', 'step', 'mode_heading', 'mode_no_card', 'mode_no_card_hint', 'mode_with_card', 'mode_with_card_hint', 'names_heading',
    'names_hint', 'name_placeholder', 'add_player', 'remove_player', 'roles_heading', 'roles_total',
    'roles_filled', 'role_settings', 'ghost_spirit_note', 'rules_heading', 'player_passwords', 'time_heading', 'time_value', 'minute', 'start',
  ],
  problems: [
    'too_few_players', 'too_many_players', 'empty_name', 'duplicate_name', 'no_wolf', 'too_many_roles',
    'too_few_roles', 'twin_pair', 'grandmother_needs_red_hood', 'red_hood_needs_grandmother',
    'aura_seer_needs_villagers',
  ],
  rules: [...ROLE_RULE_KEYS, 'reveal_role_on_death'],
  option_help: ['open', 'on', 'off'],
  option_on: ROLE_RULE_KEYS,
  option_off: ROLE_RULE_KEYS,
  clairvoyant_sides: ['label', 'all', 'current', 'original', 'all_hint', 'current_hint', 'original_hint', 'all_note', 'current_note', 'original_note'],
  scapegoat_min_voters: ['label', 'hint', 'note'],
  spirit: ['open_reveal', 'open_ask', 'unavailable', 'reveal_hint', 'reveal', 'reveal_public', 'ask_hint', 'alive', 'yes', 'no', 'answer_public', 'revealed'],
  ghost: ['reminder', 'label', 'hint', 'save', 'saved', 'public'],
  host: [
    'night', 'day', 'deal', 'deal_hint', 'start_deal', 'dealt_hint', 'ready', 'ready_hint', 'start_night', 'undo', 'nothing_to_undo', 'menu', 'log', 'players',
    'roles_in_game', 'cancel_game', 'cancel_title', 'cancel_message', 'unknown_role', 'flip_hint', 'flip_card', 'flip_all', 'cover_all', 'dead', 'pending',
    'home', 'edit_seats', 'log_empty', 'in_couple', 'in_cult', 'blessed', 'hoodlum_target', 'awaiting_bite_death', 'awaiting_rust_death', 'awaiting_conversion', 'warded', 'doused', 'awaiting_taming',
  ],
  night: [
    'wakes_without_bite',
    'wolf_pack', 'turn_count', 'fake', 'fake_hint', 'assign', 'assign_count', 'assign_confirm',
    'pick_target', 'pick_trail_middle', 'pick_stand_in_target', 'pick_silver_wolf_target', 'skip', 'next_turn', 'sleep', 'chosen', 'skipped',
    'stand_in_chosen', 'stand_in_skipped', 'silver_wolf_chosen', 'silver_wolf_skipped', 'result', 'result_wolf',
    'result_village', 'result_neutral', 'save', 'poison', 'potion_left', 'potion_empty', 'victim',
    'no_victim', 'assign_wake', 'assign_sleep', 'assigned', 'met', 'pack_sick', 'silver_wolf_pack_sick', 'use_convert', 'use_convert_hint', 'use_convert_hint_old', 'converting',
    'use_extra_bite', 'use_extra_bite_hint', 'pick_extra_bite', 'extra_bite_requires_targets', 'extra_biting',
    'pick_targets', 'double_bite_hint', 'pick_bite_targets', 'convert_first_hint', 'convert_first_note', 'biting',
    'neighbor', 'draw_gambler', 'draw_red_hood', 'draw_confirm', 'gambler_hit', 'gambler_miss', 'no_wolf_left',
    'cupid_hint', 'same_side', 'other_side', 'pair', 'around', 'has_wolf', 'no_wolf', 'one_wolf', 'summary', 'summary_hint', 'resolve', 'resolve_title', 'resolve_message',
    'trail_group', 'trail_lost', 'stand_in_summary',
    'fang_asleep', 'ghost_done', 'pick_side', 'side_wolf', 'side_village', 'chose_wolf', 'chose_village', 'draw_aura', 'aura_intro', 'aura_none', 'aura_none_short',
    'use_burn', 'use_burn_hint', 'burn_empty', 'burned', 'doused_chosen', 'pick_direction', 'side_left', 'side_right', 'tamed',
  ],
  invalid: [
    'dead', 'wolf_teammate', 'guarded_last_night', 'stood_last_night', 'guard_self', 'assigned', 'self', 'seer_self',
    'witch_poison_self', 'in_couple', 'in_cult', 'no_three', 'pack_target', 'extra_bite_target', 'prince_revealed', 'doused',
  ],
  notice: ['title', 'changed', 'hint', 'show', 'skip', 'bonus_hint', 'bonus_impossible', 'continue', 'close_eyes'],
  relic: ['choices', 'silent_hint', 'empty_hint', 'undo', 'take', 'handover_hint', 'bonus_hint'],
  day: [
    'wake', 'read_aloud', 'nobody_died', 'died', 'died_with_role', 'start_discussion', 'discussion',
    'start_vote', 'vote', 'vote_hint', 'nobody', 'lynch_title', 'lynch_message', 'lynch_nobody_message',
    'hanged', 'hanged_with_role', 'nobody_hanged', 'to_night',
    'effects', 'muted', 'voteless', 'muted_line', 'voteless_line', 'double_lynch', 'spared', 'waiting', 'waiting_hint', 'second_vote',
    'open_shot', 'shot_hint', 'shot_host_only', 'shot_unavailable', 'shot_title', 'shot_message', 'shoot',
    'shot_public', 'shot_public_with_role', 'shot_done', 'shot_hit', 'shot_miss', 'shot_revealed',
    'tie', 'tie_hint', 'lynch_tie_message', 'lynch_tie_nobody_message', 'tie_hanged', 'tie_hanged_with_role', 'tie_nobody',
    'pardon', 'pardon_message', 'pardoned', 'mayor_revealed',
  ],
  timer: ['start', 'pause', 'resume', 'finish', 'expired', 'ended'],
  end: [
    'role_changes', 'earlier_role_changes',
    'couple', 'twin', 'fool', 'solo_killer', 'cult_leader', 'lone_wolf', 'silver_wolf', 'silver_wolf_loses', 'village', 'wolf', 'arsonist', 'hoodlum', 'nobody',
    'also_wins', 'finish', 'cancelled', 'all_roles', 'alive',
  ],
  player_cards: ['hold', 'details'],
  role_detail: ['skill', 'when', 'limit', 'win', 'notes'],
  gallery: ['single_card', 'two_cards'],
} as const

export const LOG_SCHEMA = {
  sections: ['setup', 'night', 'day'],
  lines: [
    'relic_take', 'relic_skip',
    'start_night', 'resolve_night', 'assign', 'target', 'target_wolf_pack', 'target_extra_bite', 'hidden_target',
    'target_guard', 'target_stand_in', 'target_silver_wolf', 'target_result', 'target_trail_found', 'target_trail_lost', 'target_convert', 'witch_save',
    'witch_poison', 'skip', 'skip_stand_in', 'skip_silver_wolf', 'nobody_died', 'deaths', 'death', 'start_discussion', 'start_vote', 'lynch',
    'lynch_spared', 'lynch_followers', 'role_change', 'notice_done', 'lynch_nobody', 'reorder_seats', 'winner', 'cancelled', 'end_game',
    'shot_hit', 'shot_miss', 'shot_followers', 'target_aura_seer', 'side_choice_wolf', 'side_choice_village',
    'tie', 'tie_nobody', 'lynch_pardoned', 'spirit_reveal', 'spirit_ask', 'ghost_clue', 'ghost_death', 'target_arsonist', 'burn', 'tame', 'tame_none',
  ],
  causes: ['wolf', 'silver_wolf', 'poison', 'huntress', 'solo_killer', 'gambler', 'vampire', 'couple', 'hunter', 'terrorist', 'rust', 'lynch', 'bounty', 'old_age', 'fire'],
} as const

export const CONTENT_SCHEMAS: Record<string, Record<string, readonly string[]>> = {
  'ui.yaml': UI_SCHEMA,
  'log.yaml': LOG_SCHEMA,
  'guide.yaml': {
    overview: ['title', 'prepare', 'host'],
    modes: ['title', 'no_card', 'with_card'],
    night: ['title', 'start', 'turn', 'resolve'],
    day: ['title', 'announce', 'discuss', 'vote'],
    win: ['title', 'village', 'wolf', 'neutral', 'other'],
  },
}

type Schema = Record<string, readonly string[]>
export type TextOf<S extends Schema> = { [Section in keyof S]: Record<S[Section][number], string> }
