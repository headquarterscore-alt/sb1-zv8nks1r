export type QueueType = 'normal' | 'role' | 'team' | 'koth';
export type QueueStatus = 'active' | 'locked' | 'inactive';

export interface Queue {
  id: string;
  name: string;
  type: QueueType;
  team_size: number;
  team_count: number;
  description: string | null;
  status: QueueStatus;
  is_locked: boolean;
  mmr_min: number | null;
  mmr_max: number | null;
  required_role_id: string | null;
  banned_role_id: string | null;
  cooldown_minutes: number;
  anonymous_mode: boolean;
  auto_voice_enabled: boolean;
  lobby_voice_channel_id: string | null;
  auto_pull_enabled: boolean;
  return_to_lobby: boolean;
  spectator_enabled: boolean;
  spectator_role_id: string | null;
  created_at: string;
  updated_at: string;
  game_name?: string | null;
  priority_role_ids?: string[] | null;
  role_member_limits?: any;
  vote_requirements?: any;
  results_channel_id?: string | null;
  staff_results_channel_id?: string | null;
  best_of?: number;
  voting_enabled?: boolean;
  player_name_type?: string;
  channel_restrictions_enabled?: boolean;
  auto_ping_enabled?: boolean;
  auto_ping_role_id?: string | null;
  auto_ping_queue_size?: number;
  auto_ping_cooldown_enabled?: boolean;
  auto_ping_cooldown_minutes?: number;
  auto_ping_delete_after_enabled?: boolean;
  auto_ping_delete_after_seconds?: number;
  last_auto_ping_time?: string | null;
  lobby_location?: string;
  lobby_message?: string | null;
  lobby_voice_channel_enabled?: boolean;
  ready_up_enabled?: boolean;
  number_of_lobbies?: number;
  team_creation_method?: string;
  captain_selection_methods?: string[] | null;
  banned_captain_role_id?: string | null;
  captain_selection_role_id?: string | null;
  draft_type?: string;
  balance_teams_by?: string;
  rematches_enabled?: boolean;
  ties_enabled?: boolean;
  setup_temp_channels?: boolean;
  mmr_win_avg?: number;
  mmr_loss_avg?: number;
  mmr_tie_avg?: number;
  mmr_variance?: number;
  mmr_hidden?: boolean;
  mmr_lowest_assignable?: number;
  mmr_highest_assignable?: number | null;
  mmr_decay_enabled?: boolean;
  mmr_decay_amount?: number;
  mmr_decay_minimum?: number;
  mmr_decay_timer_seconds?: number;
  monthly_stats_enabled?: boolean;
  monthly_stats_mode?: string;
  streak_multiplier_enabled?: boolean;
  placement_multiplier_enabled?: boolean;
  map_bans_per_team?: number;
  map_selection_method?: string;
  hero_bans_per_team?: number;
  hero_ban_voters?: string;
  reset_timer_seconds?: number;
  menu_timer_seconds?: number;
  cleanup_timer_seconds?: number;
  delay_winner_vote_seconds?: number;
  afk_kick_enabled?: boolean;
  afk_kick_timer_seconds?: number;
  anticheat_enabled?: boolean;
  anticheat_channel_id?: string | null;
  anticheat_flagged_role_id?: string | null;
  anticheat_min_account_age_days?: number;
  anticheat_streak_threshold?: number;
  anticheat_track_rejoins?: boolean;
  anticheat_track_incorrect_voting?: boolean;
  show_rating_in_name?: boolean;
  rating_source?: string;
  nickname_suffix_format?: string;
  predictions_enabled?: boolean;
  predictions_channel_id?: string | null;
  predictions_timer_seconds?: number;
  predictions_role_id?: string | null;
  temp_channel_category_id?: string | null;
  unlocked_channel_name?: string | null;
  ready_up_timer_minutes?: number;
  sharedstatsname?: string | null;
  icon_emoji?: string | null;
  win_mmr_delta?: number;
  loss_mmr_delta?: number;
  starting_mmr_default?: number;
  underdog_bonus_enabled?: boolean;
  underdog_threshold?: number;
  underdog_bonus_amount?: number;
  placement_enabled?: boolean;
  placement_games?: number;
  placement_kfactor_boost?: number;
  streak_enabled?: boolean;
  streak_bonus_per_win?: number;
  streak_max_bonus?: number;
  streak_min_activate?: number;
  decay_enabled?: boolean;
  decay_amount?: number;
  decay_days?: number;
  decay_grace_days?: number;
  show_mmr_in_nickname?: boolean;
  mmr_nickname_format?: string;
  nickname_update_frequency?: string;
  show_tier_emoji?: boolean;
  min_account_age_days?: number;
  max_queue_time_minutes?: number;
  require_ready_check?: boolean;
  match_category_id?: string | null;
  tournament_mmr_multiplier?: number;
  tournament_finals_bonus?: number;
  tournament_semis_bonus?: number;
}

export interface QueueRole {
  id: string;
  queue_id: string;
  role_name: string;
  slots_per_team: number;
  role_icon: string | null;
  sort_order: number;
  created_at: string;
}

export interface QueueTeam {
  id: string;
  queue_id: string;
  team_name: string;
  max_players: number;
  team_color: string;
  sort_order: number;
  created_at: string;
}

export interface QueuePlayer {
  id: string;
  queue_id: string;
  player_id: string;
  player_name: string;
  player_avatar: string | null;
  mmr_rating: number;
  selected_role_id: string | null;
  selected_team_id: string | null;
  priority: number;
  joined_at: string;
  created_at: string;
}

export interface Player {
  id: string;
  username: string;
  avatar_url: string | null;
  mmr_rating: number;
  total_matches: number;
  wins: number;
  losses: number;
  created_at: string;
  updated_at: string;
}

export interface Match {
  id: string;
  queue_id: string;
  match_date: string;
  winner_team: number;
  duration_minutes: number | null;
  created_at: string;
}

export interface MatchPlayer {
  id: string;
  match_id: string;
  player_id: string;
  team_number: number;
  mmr_before: number;
  mmr_after: number;
  mmr_change: number;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  event_type: 'join' | 'leave' | 'create' | 'match' | 'tournament';
  description: string;
  icon: string;
  color: string;
  created_at: string;
}
