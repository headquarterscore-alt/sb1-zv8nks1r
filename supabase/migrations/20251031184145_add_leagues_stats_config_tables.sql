/*
  # Leagues, Stats, and Configuration Tables

  ## Overview
  Adds league management, comprehensive player statistics, bot configuration,
  and dashboard settings functionality.

  ## New Tables

  ### 1. `league_seasons`
  Stores league season configurations
  - `id` (uuid, primary key) - Unique season identifier
  - `name` (text) - Season name (e.g., "Spring 2025")
  - `start_date` (timestamptz) - Season start
  - `end_date` (timestamptz) - Season end
  - `auto_reset` (boolean) - Auto-reset on end
  - `shared_stats_name` (text) - Cross-season continuity name
  - `scoring_system` (text) - 'elo' or 'points'
  - `elo_k_factor` (integer) - ELO K-factor (10-50)
  - `elo_initial_rating` (integer) - ELO starting rating
  - `points_win` (integer) - Points for win
  - `points_draw` (integer) - Points for draw
  - `points_loss` (integer) - Points for loss
  - `is_active` (boolean) - Current active season
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update

  ### 2. `league_rank_roles`
  Configures automatic rank-based role assignment
  - `id` (uuid, primary key) - Unique identifier
  - `season_id` (uuid, foreign key) - Associated season
  - `role_id` (text) - Discord role ID
  - `display_name` (text) - Display name (e.g., "Bronze")
  - `mmr_start` (integer) - MMR range start
  - `mmr_end` (integer) - MMR range end
  - `color` (text) - Display color hex
  - `sort_order` (integer) - Display order
  - `created_at` (timestamptz) - Creation timestamp

  ### 3. `league_top_roles`
  Configures top position role rewards
  - `id` (uuid, primary key) - Unique identifier
  - `season_id` (uuid, foreign key) - Associated season
  - `role_id` (text) - Discord role ID
  - `position_count` (integer) - Number of top positions (e.g., 10)
  - `created_at` (timestamptz) - Creation timestamp

  ### 4. `league_standings`
  Current league leaderboard standings
  - `id` (uuid, primary key) - Unique identifier
  - `season_id` (uuid, foreign key) - Associated season
  - `player_id` (text) - Discord user ID
  - `current_rank` (integer) - Current rank position
  - `rating` (integer) - Current ELO/Points
  - `matches_played` (integer) - Total matches
  - `wins` (integer) - Total wins
  - `losses` (integer) - Total losses
  - `draws` (integer) - Total draws
  - `win_rate` (decimal) - Win percentage
  - `current_streak` (integer) - Current streak
  - `streak_type` (text) - 'win' or 'loss'
  - `trend` (integer) - Rating change last 7 days
  - `highest_rating` (integer) - Peak rating achieved
  - `updated_at` (timestamptz) - Last update

  ### 5. `player_statistics`
  Comprehensive player stats
  - `id` (uuid, primary key) - Unique identifier
  - `player_id` (text, unique) - Discord user ID
  - `total_matches` (integer) - Lifetime matches
  - `total_wins` (integer) - Lifetime wins
  - `total_losses` (integer) - Lifetime losses
  - `total_draws` (integer) - Lifetime draws
  - `highest_mmr` (integer) - Highest MMR achieved
  - `longest_win_streak` (integer) - Best win streak
  - `total_playtime_minutes` (integer) - Total time played
  - `favorite_queue_id` (uuid, nullable) - Most played queue
  - `last_match_date` (timestamptz) - Last match played
  - `created_at` (timestamptz) - Registration date
  - `updated_at` (timestamptz) - Last update

  ### 6. `bot_configuration`
  Bot feature and permission settings
  - `id` (uuid, primary key) - Config identifier (singleton)
  - `tournament_module_enabled` (boolean) - Enable tournaments
  - `league_system_enabled` (boolean) - Enable leagues
  - `match_management_enabled` (boolean) - Enable matches
  - `mmr_tracking_enabled` (boolean) - Enable MMR
  - `auto_announcements_enabled` (boolean) - Auto announcements
  - `auto_voice_enabled` (boolean) - Auto voice channels
  - `match_transcripts_enabled` (boolean) - Save transcripts
  - `auto_role_rewards_enabled` (boolean) - Auto assign roles
  - `spectator_system_enabled` (boolean) - Enable spectators
  - `anticheat_enabled` (boolean) - Enable anti-cheat
  - `admin_role_ids` (text[]) - Admin role IDs array
  - `moderator_role_ids` (text[]) - Moderator role IDs
  - `queue_manager_role_ids` (text[]) - Queue manager roles
  - `spectator_role_id` (text) - Spectator role
  - `banned_role_id` (text) - Banned role
  - `auto_ping_role_id` (text) - Auto-ping role
  - `match_text_category_id` (text) - Match text category
  - `match_voice_category_id` (text) - Match voice category
  - `lobby_voice_channel_id` (text) - Lobby voice channel
  - `results_channel_id` (text) - Results channel
  - `staff_channel_id` (text) - Staff management channel
  - `tournament_channel_id` (text) - Tournament channel
  - `league_channel_id` (text) - League channel
  - `queue_status_channel_id` (text) - Queue status channel
  - `bot_log_channel_id` (text) - Bot log channel
  - `anticheat_channel_id` (text) - Anti-cheat channel
  - `audit_log_channel_id` (text) - Audit log channel
  - `anticheat_min_account_age` (integer) - Min account days
  - `anticheat_flag_streak_threshold` (integer) - Flag streak over
  - `anticheat_auto_ban_threshold` (integer) - Auto-ban after flags
  - `default_ready_timeout_minutes` (integer) - Ready timeout
  - `default_match_timeout_minutes` (integer) - Match timeout
  - `mmr_penalty_afk` (integer) - AFK MMR penalty
  - `allow_match_cancel_votes` (boolean) - Allow cancel votes
  - `min_votes_to_cancel` (integer) - Min votes needed
  - `show_mmr_in_nickname` (boolean) - Show MMR in nick
  - `mmr_nickname_format` (text) - MMR format string
  - `nickname_update_frequency` (text) - Update frequency
  - `show_rank_emoji_in_nickname` (boolean) - Show rank emoji
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update

  ### 7. `dashboard_settings`
  Dashboard customization and access
  - `id` (uuid, primary key) - Settings identifier (singleton)
  - `custom_logo_url` (text) - Custom logo
  - `custom_banner_url` (text) - Custom banner
  - `accent_color` (text) - Accent color hex
  - `embed_color` (text) - Bot embed color
  - `website_url` (text) - Community website
  - `enable_public_api` (boolean) - Enable API
  - `api_key` (text) - API key
  - `results_webhook_url` (text) - Results webhook
  - `tournament_webhook_url` (text) - Tournament webhook
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update

  ### 8. `dashboard_users`
  Dashboard access control
  - `id` (uuid, primary key) - Unique identifier
  - `discord_user_id` (text, unique) - Discord user ID
  - `username` (text) - Discord username
  - `avatar_url` (text) - Avatar URL
  - `access_level` (text) - 'owner', 'admin', 'moderator', 'readonly'
  - `last_login` (timestamptz) - Last login time
  - `created_at` (timestamptz) - Account created
  - `updated_at` (timestamptz) - Last update

  ### 9. `audit_logs`
  System audit trail
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (text) - User who performed action
  - `action_type` (text) - Type of action
  - `description` (text) - Action description
  - `ip_address` (text) - User IP address
  - `metadata` (jsonb) - Additional data
  - `created_at` (timestamptz) - Action timestamp

  ## Security
  - Enable RLS on all tables
  - Add appropriate policies for access control

  ## Indexes
  - Index player_id for fast lookups
  - Index season_id for league queries
  - Index rankings for leaderboard
*/

-- Create league_seasons table
CREATE TABLE IF NOT EXISTS league_seasons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  start_date timestamptz NOT NULL,
  end_date timestamptz NOT NULL,
  auto_reset boolean DEFAULT false,
  shared_stats_name text,
  scoring_system text DEFAULT 'elo',
  elo_k_factor integer DEFAULT 32,
  elo_initial_rating integer DEFAULT 1200,
  points_win integer DEFAULT 3,
  points_draw integer DEFAULT 1,
  points_loss integer DEFAULT 0,
  is_active boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create league_rank_roles table
CREATE TABLE IF NOT EXISTS league_rank_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id uuid NOT NULL REFERENCES league_seasons(id) ON DELETE CASCADE,
  role_id text NOT NULL,
  display_name text NOT NULL,
  mmr_start integer NOT NULL,
  mmr_end integer NOT NULL,
  color text DEFAULT '#4f46e5',
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create league_top_roles table
CREATE TABLE IF NOT EXISTS league_top_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id uuid NOT NULL REFERENCES league_seasons(id) ON DELETE CASCADE,
  role_id text NOT NULL,
  position_count integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create league_standings table
CREATE TABLE IF NOT EXISTS league_standings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id uuid NOT NULL REFERENCES league_seasons(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  current_rank integer DEFAULT 0,
  rating integer DEFAULT 1200,
  matches_played integer DEFAULT 0,
  wins integer DEFAULT 0,
  losses integer DEFAULT 0,
  draws integer DEFAULT 0,
  win_rate decimal DEFAULT 0,
  current_streak integer DEFAULT 0,
  streak_type text DEFAULT 'none',
  trend integer DEFAULT 0,
  highest_rating integer DEFAULT 1200,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(season_id, player_id)
);

-- Create player_statistics table
CREATE TABLE IF NOT EXISTS player_statistics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id text UNIQUE NOT NULL,
  total_matches integer DEFAULT 0,
  total_wins integer DEFAULT 0,
  total_losses integer DEFAULT 0,
  total_draws integer DEFAULT 0,
  highest_mmr integer DEFAULT 1000,
  longest_win_streak integer DEFAULT 0,
  total_playtime_minutes integer DEFAULT 0,
  favorite_queue_id uuid REFERENCES queues(id) ON DELETE SET NULL,
  last_match_date timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create bot_configuration table
CREATE TABLE IF NOT EXISTS bot_configuration (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_module_enabled boolean DEFAULT true,
  league_system_enabled boolean DEFAULT true,
  match_management_enabled boolean DEFAULT true,
  mmr_tracking_enabled boolean DEFAULT true,
  auto_announcements_enabled boolean DEFAULT false,
  auto_voice_enabled boolean DEFAULT false,
  match_transcripts_enabled boolean DEFAULT true,
  auto_role_rewards_enabled boolean DEFAULT false,
  spectator_system_enabled boolean DEFAULT false,
  anticheat_enabled boolean DEFAULT false,
  admin_role_ids text[] DEFAULT '{}',
  moderator_role_ids text[] DEFAULT '{}',
  queue_manager_role_ids text[] DEFAULT '{}',
  spectator_role_id text,
  banned_role_id text,
  auto_ping_role_id text,
  match_text_category_id text,
  match_voice_category_id text,
  lobby_voice_channel_id text,
  results_channel_id text,
  staff_channel_id text,
  tournament_channel_id text,
  league_channel_id text,
  queue_status_channel_id text,
  bot_log_channel_id text,
  anticheat_channel_id text,
  audit_log_channel_id text,
  anticheat_min_account_age integer DEFAULT 14,
  anticheat_flag_streak_threshold integer DEFAULT 10,
  anticheat_auto_ban_threshold integer DEFAULT 5,
  default_ready_timeout_minutes integer DEFAULT 5,
  default_match_timeout_minutes integer DEFAULT 10,
  mmr_penalty_afk integer DEFAULT 50,
  allow_match_cancel_votes boolean DEFAULT true,
  min_votes_to_cancel integer DEFAULT 3,
  show_mmr_in_nickname boolean DEFAULT false,
  mmr_nickname_format text DEFAULT '(MMR)',
  nickname_update_frequency text DEFAULT 'real-time',
  show_rank_emoji_in_nickname boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create dashboard_settings table
CREATE TABLE IF NOT EXISTS dashboard_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  custom_logo_url text,
  custom_banner_url text,
  accent_color text DEFAULT '#4f46e5',
  embed_color text DEFAULT '#4f46e5',
  website_url text,
  enable_public_api boolean DEFAULT false,
  api_key text,
  results_webhook_url text,
  tournament_webhook_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create dashboard_users table
CREATE TABLE IF NOT EXISTS dashboard_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  discord_user_id text UNIQUE NOT NULL,
  username text NOT NULL,
  avatar_url text,
  access_level text DEFAULT 'readonly',
  last_login timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  action_type text NOT NULL,
  description text NOT NULL,
  ip_address text,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- Insert default bot configuration if none exists
INSERT INTO bot_configuration (id)
SELECT gen_random_uuid()
WHERE NOT EXISTS (SELECT 1 FROM bot_configuration LIMIT 1);

-- Insert default dashboard settings if none exists
INSERT INTO dashboard_settings (id)
SELECT gen_random_uuid()
WHERE NOT EXISTS (SELECT 1 FROM dashboard_settings LIMIT 1);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_league_standings_season_id ON league_standings(season_id);
CREATE INDEX IF NOT EXISTS idx_league_standings_player_id ON league_standings(player_id);
CREATE INDEX IF NOT EXISTS idx_league_standings_rank ON league_standings(current_rank);
CREATE INDEX IF NOT EXISTS idx_player_statistics_player_id ON player_statistics(player_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dashboard_users_discord_id ON dashboard_users(discord_user_id);

-- Enable Row Level Security
ALTER TABLE league_seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE league_rank_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE league_top_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE league_standings ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE bot_configuration ENABLE ROW LEVEL SECURITY;
ALTER TABLE dashboard_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE dashboard_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (permissive for demo - tighten in production)
CREATE POLICY "Allow all read access to league_seasons"
  ON league_seasons FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to league_seasons"
  ON league_seasons FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to league_rank_roles"
  ON league_rank_roles FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to league_rank_roles"
  ON league_rank_roles FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to league_top_roles"
  ON league_top_roles FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to league_top_roles"
  ON league_top_roles FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to league_standings"
  ON league_standings FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to league_standings"
  ON league_standings FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to player_statistics"
  ON player_statistics FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to player_statistics"
  ON player_statistics FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to bot_configuration"
  ON bot_configuration FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to bot_configuration"
  ON bot_configuration FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to dashboard_settings"
  ON dashboard_settings FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to dashboard_settings"
  ON dashboard_settings FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to dashboard_users"
  ON dashboard_users FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to dashboard_users"
  ON dashboard_users FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to audit_logs"
  ON audit_logs FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to audit_logs"
  ON audit_logs FOR ALL TO public USING (true) WITH CHECK (true);
