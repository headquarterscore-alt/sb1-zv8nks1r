/*
  # Extended Queue Configuration

  ## Overview
  Adds comprehensive queue configuration options based on DuelCore queue system export.
  
  ## New Columns Added to `queues` Table
  
  ### Misc Info
  - `game_name` (text) - Display name for the game/queue
  - `priority_role_ids` (text[]) - Array of priority role IDs
  - `role_member_limits` (jsonb) - Role-based member limits
  - `vote_requirements` (jsonb) - Vote requirement settings (default, winner vote)
  - `results_channel_id` (text) - Results posting channel
  - `staff_results_channel_id` (text) - Staff results channel
  - `best_of` (integer) - Best of N matches (default 1)
  - `voting_enabled` (boolean) - Enable/disable voting
  - `player_name_type` (text) - 'nicknames' or 'usernames'
  - `channel_restrictions_enabled` (boolean) - Enable channel restrictions
  - `auto_ping_enabled` (boolean) - Auto ping players
  - `lobby_location` (text) - Where lobby is created
  - `lobby_message` (text) - Custom lobby message
  - `lobby_voice_channel_enabled` (boolean) - Enable lobby voice
  - `lobby_voice_channel_id` (text) - Lobby voice channel ID
  - `ready_up_enabled` (boolean) - Enable ready up mode
  
  ### Team Setup
  - `number_of_lobbies` (integer) - Number of simultaneous lobbies
  - `team_creation_method` (text) - 'captains', 'random', 'balanced'
  - `captain_selection_methods` (text[]) - Methods for selecting captains
  - `banned_captain_role_id` (text) - Role banned from being captain
  - `captain_selection_role_id` (text) - Required role for captains
  - `draft_type` (text) - 'snake', 'linear', 'random'
  - `balance_teams_by` (text) - 'mmr', 'roles', 'random'
  - `rematches_enabled` (boolean) - Allow rematches
  - `ties_enabled` (boolean) - Allow ties
  - `setup_temp_channels` (boolean) - Create temporary channels for setup
  
  ### MMR Configuration
  - `mmr_win_avg` (numeric) - Average MMR gain for wins
  - `mmr_loss_avg` (numeric) - Average MMR loss for losses
  - `mmr_tie_avg` (numeric) - Average MMR change for ties
  - `mmr_variance` (numeric) - MMR variance for matchmaking
  - `mmr_hidden` (boolean) - Hide MMR from players
  - `mmr_lowest_assignable` (integer) - Lowest assignable MMR
  - `mmr_highest_assignable` (integer) - Highest assignable MMR
  - `mmr_decay_enabled` (boolean) - Enable MMR decay
  - `mmr_decay_amount` (integer) - MMR decay amount
  - `mmr_decay_minimum` (integer) - Minimum MMR after decay
  - `mmr_decay_timer_seconds` (integer) - Decay timer in seconds
  - `monthly_stats_enabled` (boolean) - Enable monthly stats
  - `monthly_stats_mode` (text) - 'rolling' or 'calendar'
  - `streak_multiplier_enabled` (boolean) - Enable streak multipliers
  - `placement_multiplier_enabled` (boolean) - Enable placement multipliers
  
  ### Maps & Heroes
  - `map_bans_per_team` (integer) - Number of map bans per team
  - `map_selection_method` (text) - 'vote', 'random', 'captain'
  - `hero_bans_per_team` (integer) - Number of hero bans per team
  - `hero_ban_voters` (text) - 'everyone', 'captains', 'team'
  
  ### Timers
  - `reset_timer_seconds` (integer) - Queue reset timer
  - `menu_timer_seconds` (integer) - Menu interaction timer
  - `cleanup_timer_seconds` (integer) - Cleanup timer
  - `delay_winner_vote_seconds` (integer) - Delay before winner vote
  - `afk_kick_enabled` (boolean) - Enable AFK kick
  - `afk_kick_timer_seconds` (integer) - AFK kick timer
  
  ### Anti-Cheat
  - `anticheat_enabled` (boolean) - Enable anti-cheat
  - `anticheat_channel_id` (text) - Anti-cheat alert channel
  - `anticheat_flagged_role_id` (text) - Role for flagged players
  - `anticheat_min_account_age_days` (integer) - Minimum account age
  - `anticheat_streak_threshold` (integer) - Win/loss streak threshold
  - `anticheat_track_rejoins` (boolean) - Track rejoins
  - `anticheat_track_incorrect_voting` (boolean) - Track incorrect voting
  
  ### Display
  - `show_rating_in_name` (boolean) - Show rating in nickname
  - `rating_source` (text) - Where to grab rating from
  - `nickname_suffix_format` (text) - Format for nickname suffix
  
  ### Predictions
  - `predictions_enabled` (boolean) - Enable predictions
  - `predictions_channel_id` (text) - Predictions channel
  - `predictions_timer_seconds` (integer) - Prediction timer
  - `predictions_role_id` (text) - Role for predictions
*/

-- Add new columns to queues table
DO $$
BEGIN
  -- Misc Info
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'game_name') THEN
    ALTER TABLE queues ADD COLUMN game_name text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'priority_role_ids') THEN
    ALTER TABLE queues ADD COLUMN priority_role_ids text[];
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'role_member_limits') THEN
    ALTER TABLE queues ADD COLUMN role_member_limits jsonb;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'vote_requirements') THEN
    ALTER TABLE queues ADD COLUMN vote_requirements jsonb DEFAULT '{"default": "majority", "winner": "majority"}'::jsonb;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'results_channel_id') THEN
    ALTER TABLE queues ADD COLUMN results_channel_id text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'staff_results_channel_id') THEN
    ALTER TABLE queues ADD COLUMN staff_results_channel_id text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'best_of') THEN
    ALTER TABLE queues ADD COLUMN best_of integer DEFAULT 1;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'voting_enabled') THEN
    ALTER TABLE queues ADD COLUMN voting_enabled boolean DEFAULT true;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'player_name_type') THEN
    ALTER TABLE queues ADD COLUMN player_name_type text DEFAULT 'nicknames';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'channel_restrictions_enabled') THEN
    ALTER TABLE queues ADD COLUMN channel_restrictions_enabled boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'auto_ping_enabled') THEN
    ALTER TABLE queues ADD COLUMN auto_ping_enabled boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'lobby_location') THEN
    ALTER TABLE queues ADD COLUMN lobby_location text DEFAULT 'channel';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'lobby_message') THEN
    ALTER TABLE queues ADD COLUMN lobby_message text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'lobby_voice_channel_enabled') THEN
    ALTER TABLE queues ADD COLUMN lobby_voice_channel_enabled boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'ready_up_enabled') THEN
    ALTER TABLE queues ADD COLUMN ready_up_enabled boolean DEFAULT false;
  END IF;
  
  -- Team Setup
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'number_of_lobbies') THEN
    ALTER TABLE queues ADD COLUMN number_of_lobbies integer DEFAULT 1;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'team_creation_method') THEN
    ALTER TABLE queues ADD COLUMN team_creation_method text DEFAULT 'random';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'captain_selection_methods') THEN
    ALTER TABLE queues ADD COLUMN captain_selection_methods text[];
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'banned_captain_role_id') THEN
    ALTER TABLE queues ADD COLUMN banned_captain_role_id text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'captain_selection_role_id') THEN
    ALTER TABLE queues ADD COLUMN captain_selection_role_id text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'draft_type') THEN
    ALTER TABLE queues ADD COLUMN draft_type text DEFAULT 'snake';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'balance_teams_by') THEN
    ALTER TABLE queues ADD COLUMN balance_teams_by text DEFAULT 'mmr';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'rematches_enabled') THEN
    ALTER TABLE queues ADD COLUMN rematches_enabled boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'ties_enabled') THEN
    ALTER TABLE queues ADD COLUMN ties_enabled boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'setup_temp_channels') THEN
    ALTER TABLE queues ADD COLUMN setup_temp_channels boolean DEFAULT false;
  END IF;
  
  -- MMR Configuration
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'mmr_win_avg') THEN
    ALTER TABLE queues ADD COLUMN mmr_win_avg numeric DEFAULT 25;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'mmr_loss_avg') THEN
    ALTER TABLE queues ADD COLUMN mmr_loss_avg numeric DEFAULT 25;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'mmr_tie_avg') THEN
    ALTER TABLE queues ADD COLUMN mmr_tie_avg numeric DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'mmr_variance') THEN
    ALTER TABLE queues ADD COLUMN mmr_variance numeric DEFAULT 350;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'mmr_hidden') THEN
    ALTER TABLE queues ADD COLUMN mmr_hidden boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'mmr_lowest_assignable') THEN
    ALTER TABLE queues ADD COLUMN mmr_lowest_assignable integer DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'mmr_highest_assignable') THEN
    ALTER TABLE queues ADD COLUMN mmr_highest_assignable integer;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'mmr_decay_enabled') THEN
    ALTER TABLE queues ADD COLUMN mmr_decay_enabled boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'mmr_decay_amount') THEN
    ALTER TABLE queues ADD COLUMN mmr_decay_amount integer DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'mmr_decay_minimum') THEN
    ALTER TABLE queues ADD COLUMN mmr_decay_minimum integer DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'mmr_decay_timer_seconds') THEN
    ALTER TABLE queues ADD COLUMN mmr_decay_timer_seconds integer DEFAULT 604800;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'monthly_stats_enabled') THEN
    ALTER TABLE queues ADD COLUMN monthly_stats_enabled boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'monthly_stats_mode') THEN
    ALTER TABLE queues ADD COLUMN monthly_stats_mode text DEFAULT 'rolling';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'streak_multiplier_enabled') THEN
    ALTER TABLE queues ADD COLUMN streak_multiplier_enabled boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'placement_multiplier_enabled') THEN
    ALTER TABLE queues ADD COLUMN placement_multiplier_enabled boolean DEFAULT false;
  END IF;
  
  -- Maps & Heroes
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'map_bans_per_team') THEN
    ALTER TABLE queues ADD COLUMN map_bans_per_team integer DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'map_selection_method') THEN
    ALTER TABLE queues ADD COLUMN map_selection_method text DEFAULT 'vote';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'hero_bans_per_team') THEN
    ALTER TABLE queues ADD COLUMN hero_bans_per_team integer DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'hero_ban_voters') THEN
    ALTER TABLE queues ADD COLUMN hero_ban_voters text DEFAULT 'everyone';
  END IF;
  
  -- Timers
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'reset_timer_seconds') THEN
    ALTER TABLE queues ADD COLUMN reset_timer_seconds integer DEFAULT 3600;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'menu_timer_seconds') THEN
    ALTER TABLE queues ADD COLUMN menu_timer_seconds integer DEFAULT 60;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'cleanup_timer_seconds') THEN
    ALTER TABLE queues ADD COLUMN cleanup_timer_seconds integer DEFAULT 300;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'delay_winner_vote_seconds') THEN
    ALTER TABLE queues ADD COLUMN delay_winner_vote_seconds integer DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'afk_kick_enabled') THEN
    ALTER TABLE queues ADD COLUMN afk_kick_enabled boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'afk_kick_timer_seconds') THEN
    ALTER TABLE queues ADD COLUMN afk_kick_timer_seconds integer DEFAULT 300;
  END IF;
  
  -- Anti-Cheat
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'anticheat_enabled') THEN
    ALTER TABLE queues ADD COLUMN anticheat_enabled boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'anticheat_channel_id') THEN
    ALTER TABLE queues ADD COLUMN anticheat_channel_id text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'anticheat_flagged_role_id') THEN
    ALTER TABLE queues ADD COLUMN anticheat_flagged_role_id text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'anticheat_min_account_age_days') THEN
    ALTER TABLE queues ADD COLUMN anticheat_min_account_age_days integer DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'anticheat_streak_threshold') THEN
    ALTER TABLE queues ADD COLUMN anticheat_streak_threshold integer DEFAULT 5;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'anticheat_track_rejoins') THEN
    ALTER TABLE queues ADD COLUMN anticheat_track_rejoins boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'anticheat_track_incorrect_voting') THEN
    ALTER TABLE queues ADD COLUMN anticheat_track_incorrect_voting boolean DEFAULT false;
  END IF;
  
  -- Display
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'show_rating_in_name') THEN
    ALTER TABLE queues ADD COLUMN show_rating_in_name boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'rating_source') THEN
    ALTER TABLE queues ADD COLUMN rating_source text DEFAULT 'most_recent_queue';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'nickname_suffix_format') THEN
    ALTER TABLE queues ADD COLUMN nickname_suffix_format text DEFAULT ' ($)';
  END IF;
  
  -- Predictions
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'predictions_enabled') THEN
    ALTER TABLE queues ADD COLUMN predictions_enabled boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'predictions_channel_id') THEN
    ALTER TABLE queues ADD COLUMN predictions_channel_id text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'predictions_timer_seconds') THEN
    ALTER TABLE queues ADD COLUMN predictions_timer_seconds integer DEFAULT 180;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'predictions_role_id') THEN
    ALTER TABLE queues ADD COLUMN predictions_role_id text;
  END IF;
END $$;