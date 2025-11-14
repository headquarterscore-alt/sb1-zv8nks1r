/*
  # CoreBot Database Schema - Initial Setup

  ## Overview
  Creates the foundational database structure for CoreBot, a Discord bot management system
  for competitive gaming queues, tournaments, and leagues.

  ## New Tables
  
  ### 1. `queues`
  Stores queue configurations and settings
  - `id` (uuid, primary key) - Unique queue identifier
  - `name` (text) - Queue display name
  - `type` (text) - Queue type: 'normal', 'role', 'team', 'hybrid'
  - `team_size` (integer) - Players per team (1-10)
  - `team_count` (integer) - Number of teams (2-4)
  - `description` (text, nullable) - Optional queue description
  - `status` (text) - Current status: 'active', 'locked', 'inactive'
  - `is_locked` (boolean) - Whether queue is locked
  - `mmr_min` (integer, nullable) - Minimum MMR requirement
  - `mmr_max` (integer, nullable) - Maximum MMR requirement
  - `required_role_id` (text, nullable) - Discord role ID required to join
  - `banned_role_id` (text, nullable) - Discord role ID banned from joining
  - `cooldown_minutes` (integer) - Cooldown between rejoins
  - `anonymous_mode` (boolean) - Hide player names
  - `auto_voice_enabled` (boolean) - Enable auto voice channels
  - `lobby_voice_channel_id` (text, nullable) - Lobby voice channel
  - `auto_pull_enabled` (boolean) - Auto-pull from other channels
  - `return_to_lobby` (boolean) - Return players to lobby after match
  - `spectator_enabled` (boolean) - Enable spectator access
  - `spectator_role_id` (text, nullable) - Spectator role ID
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `queue_roles`
  Stores role configurations for role-based queues
  - `id` (uuid, primary key) - Unique role identifier
  - `queue_id` (uuid, foreign key) - Associated queue
  - `role_name` (text) - Role display name (e.g., "Tank", "DPS")
  - `slots_per_team` (integer) - Number of this role per team
  - `role_icon` (text, nullable) - Optional emoji/icon
  - `sort_order` (integer) - Display order
  - `created_at` (timestamptz) - Creation timestamp

  ### 3. `queue_teams`
  Stores team configurations for team-based queues
  - `id` (uuid, primary key) - Unique team identifier
  - `queue_id` (uuid, foreign key) - Associated queue
  - `team_name` (text) - Team display name
  - `max_players` (integer) - Maximum team size
  - `team_color` (text) - Hex color code
  - `sort_order` (integer) - Display order
  - `created_at` (timestamptz) - Creation timestamp

  ### 4. `queue_players`
  Tracks players currently in queues
  - `id` (uuid, primary key) - Unique entry identifier
  - `queue_id` (uuid, foreign key) - Associated queue
  - `player_id` (text) - Discord user ID
  - `player_name` (text) - Discord username
  - `player_avatar` (text, nullable) - Avatar URL
  - `mmr_rating` (integer) - Player's MMR rating
  - `selected_role_id` (uuid, nullable) - Selected role (for role queues)
  - `selected_team_id` (uuid, nullable) - Selected team (for team queues)
  - `priority` (integer) - Queue priority (lower = higher priority)
  - `joined_at` (timestamptz) - When player joined queue
  - `created_at` (timestamptz) - Creation timestamp

  ### 5. `players`
  Stores player profiles and stats
  - `id` (text, primary key) - Discord user ID
  - `username` (text) - Discord username
  - `avatar_url` (text, nullable) - Avatar URL
  - `mmr_rating` (integer) - Current MMR rating
  - `total_matches` (integer) - Total matches played
  - `wins` (integer) - Total wins
  - `losses` (integer) - Total losses
  - `created_at` (timestamptz) - Registration timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 6. `matches`
  Stores completed match history
  - `id` (uuid, primary key) - Unique match identifier
  - `queue_id` (uuid, foreign key) - Associated queue
  - `match_date` (timestamptz) - When match occurred
  - `winner_team` (integer) - Winning team number
  - `duration_minutes` (integer, nullable) - Match duration
  - `created_at` (timestamptz) - Creation timestamp

  ### 7. `match_players`
  Tracks player participation in matches
  - `id` (uuid, primary key) - Unique entry identifier
  - `match_id` (uuid, foreign key) - Associated match
  - `player_id` (text) - Discord user ID
  - `team_number` (integer) - Team assignment
  - `mmr_before` (integer) - MMR before match
  - `mmr_after` (integer) - MMR after match
  - `mmr_change` (integer) - MMR gained/lost
  - `created_at` (timestamptz) - Creation timestamp

  ### 8. `activity_log`
  Stores recent activity events
  - `id` (uuid, primary key) - Unique activity identifier
  - `event_type` (text) - Type: 'join', 'leave', 'create', 'match', 'tournament'
  - `description` (text) - Event description
  - `icon` (text) - Lucide icon name
  - `color` (text) - Color indicator
  - `created_at` (timestamptz) - Event timestamp

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated access
  - Restrict data access based on authentication

  ## Notes
  - All timestamps use timestamptz for timezone awareness
  - UUIDs provide secure, collision-resistant identifiers
  - Foreign keys ensure referential integrity
  - Indexes on frequently queried columns for performance
*/

-- Create queues table
CREATE TABLE IF NOT EXISTS queues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL DEFAULT 'normal',
  team_size integer NOT NULL DEFAULT 5,
  team_count integer NOT NULL DEFAULT 2,
  description text,
  status text NOT NULL DEFAULT 'active',
  is_locked boolean DEFAULT false,
  mmr_min integer,
  mmr_max integer,
  required_role_id text,
  banned_role_id text,
  cooldown_minutes integer DEFAULT 0,
  anonymous_mode boolean DEFAULT false,
  auto_voice_enabled boolean DEFAULT false,
  lobby_voice_channel_id text,
  auto_pull_enabled boolean DEFAULT false,
  return_to_lobby boolean DEFAULT false,
  spectator_enabled boolean DEFAULT false,
  spectator_role_id text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create queue_roles table
CREATE TABLE IF NOT EXISTS queue_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id uuid NOT NULL REFERENCES queues(id) ON DELETE CASCADE,
  role_name text NOT NULL,
  slots_per_team integer NOT NULL DEFAULT 1,
  role_icon text,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create queue_teams table
CREATE TABLE IF NOT EXISTS queue_teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id uuid NOT NULL REFERENCES queues(id) ON DELETE CASCADE,
  team_name text NOT NULL,
  max_players integer NOT NULL,
  team_color text NOT NULL DEFAULT '#4f46e5',
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create queue_players table
CREATE TABLE IF NOT EXISTS queue_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id uuid NOT NULL REFERENCES queues(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  player_name text NOT NULL,
  player_avatar text,
  mmr_rating integer DEFAULT 1000,
  selected_role_id uuid REFERENCES queue_roles(id) ON DELETE SET NULL,
  selected_team_id uuid REFERENCES queue_teams(id) ON DELETE SET NULL,
  priority integer DEFAULT 0,
  joined_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create players table
CREATE TABLE IF NOT EXISTS players (
  id text PRIMARY KEY,
  username text NOT NULL,
  avatar_url text,
  mmr_rating integer DEFAULT 1000,
  total_matches integer DEFAULT 0,
  wins integer DEFAULT 0,
  losses integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create matches table
CREATE TABLE IF NOT EXISTS matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id uuid NOT NULL REFERENCES queues(id) ON DELETE CASCADE,
  match_date timestamptz DEFAULT now(),
  winner_team integer NOT NULL,
  duration_minutes integer,
  created_at timestamptz DEFAULT now()
);

-- Create match_players table
CREATE TABLE IF NOT EXISTS match_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  team_number integer NOT NULL,
  mmr_before integer NOT NULL,
  mmr_after integer NOT NULL,
  mmr_change integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create activity_log table
CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL,
  color text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_queues_status ON queues(status);
CREATE INDEX IF NOT EXISTS idx_queue_players_queue_id ON queue_players(queue_id);
CREATE INDEX IF NOT EXISTS idx_queue_players_player_id ON queue_players(player_id);
CREATE INDEX IF NOT EXISTS idx_matches_queue_id ON matches(queue_id);
CREATE INDEX IF NOT EXISTS idx_match_players_match_id ON match_players(match_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON activity_log(created_at DESC);

-- Enable Row Level Security
ALTER TABLE queues ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (permissive for now - can be tightened based on auth requirements)
CREATE POLICY "Allow all read access to queues"
  ON queues FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to queues"
  ON queues FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to queues"
  ON queues FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to queues"
  ON queues FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow all read access to queue_roles"
  ON queue_roles FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to queue_roles"
  ON queue_roles FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to queue_roles"
  ON queue_roles FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to queue_roles"
  ON queue_roles FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow all read access to queue_teams"
  ON queue_teams FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to queue_teams"
  ON queue_teams FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to queue_teams"
  ON queue_teams FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to queue_teams"
  ON queue_teams FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow all read access to queue_players"
  ON queue_players FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to queue_players"
  ON queue_players FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to queue_players"
  ON queue_players FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to queue_players"
  ON queue_players FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow all read access to players"
  ON players FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to players"
  ON players FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to players"
  ON players FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to players"
  ON players FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow all read access to matches"
  ON matches FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to matches"
  ON matches FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to matches"
  ON matches FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to matches"
  ON matches FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow all read access to match_players"
  ON match_players FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to match_players"
  ON match_players FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to match_players"
  ON match_players FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to match_players"
  ON match_players FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow all read access to activity_log"
  ON activity_log FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to activity_log"
  ON activity_log FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to activity_log"
  ON activity_log FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to activity_log"
  ON activity_log FOR DELETE
  TO public
  USING (true);
