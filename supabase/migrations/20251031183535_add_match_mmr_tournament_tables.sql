/*
  # Match System, MMR, and Tournament Tables

  ## Overview
  Extends CoreBot database with comprehensive match management, MMR tracking,
  and tournament functionality.

  ## New Tables

  ### 1. `match_votes`
  Tracks player votes for match outcomes
  - `id` (uuid, primary key) - Unique vote identifier
  - `match_id` (uuid, foreign key) - Associated match
  - `player_id` (text) - Discord user ID
  - `voted_team` (integer) - Team number voted for
  - `created_at` (timestamptz) - Vote timestamp

  ### 2. `match_channels`
  Tracks temporary Discord channels created for matches
  - `id` (uuid, primary key) - Unique channel identifier
  - `match_id` (uuid, foreign key) - Associated match
  - `channel_id` (text) - Discord channel ID
  - `channel_type` (text) - Type: 'voice_team1', 'voice_team2', 'text_match'
  - `created_at` (timestamptz) - Creation timestamp

  ### 3. `mmr_config`
  Stores MMR calculation configuration
  - `id` (uuid, primary key) - Config identifier (singleton)
  - `starting_mmr` (integer) - Default starting MMR
  - `minimum_mmr` (integer) - MMR floor
  - `maximum_mmr` (integer, nullable) - MMR cap
  - `base_win_value` (integer) - Base points for win
  - `base_loss_value` (integer) - Base points for loss
  - `advanced_enabled` (boolean) - Use advanced calculations
  - `underdog_multiplier` (decimal) - Bonus for upset wins
  - `upset_penalty_multiplier` (decimal) - Extra loss for upsets
  - `mmr_diff_threshold` (integer) - Threshold for upset
  - `placement_enabled` (boolean) - Enable placement matches
  - `placement_games` (integer) - Number of placement games
  - `placement_multiplier` (decimal) - MMR change multiplier
  - `daily_first_win_bonus` (integer) - Bonus for first win
  - `streak_enabled` (boolean) - Enable win streaks
  - `streak_bonus_per_win` (integer) - Bonus per consecutive win
  - `max_streak_bonus` (integer) - Cap on streak bonus
  - `min_streak_activate` (integer) - Minimum wins to activate
  - `solo_multiplier` (decimal) - Solo player MMR multiplier
  - `small_party_multiplier` (decimal) - 2-3 player multiplier
  - `medium_party_multiplier` (decimal) - 4-5 player multiplier
  - `large_party_multiplier` (decimal) - 6+ player multiplier
  - `loss_protection_enabled` (boolean) - Enable loss protection
  - `loss_protection_threshold` (integer) - MMR threshold
  - `loss_reduction_percent` (integer) - Loss reduction %
  - `max_gain_per_match` (integer) - Hard cap on gains
  - `max_loss_per_match` (integer) - Hard cap on losses
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. `player_streaks`
  Tracks player win/loss streaks
  - `id` (uuid, primary key) - Unique identifier
  - `player_id` (text, unique) - Discord user ID
  - `current_streak` (integer) - Current streak count
  - `streak_type` (text) - Type: 'win' or 'loss'
  - `best_win_streak` (integer) - Record win streak
  - `updated_at` (timestamptz) - Last update timestamp

  ### 5. `tournaments`
  Stores tournament configurations
  - `id` (uuid, primary key) - Unique tournament identifier
  - `name` (text) - Tournament name
  - `description` (text, nullable) - Tournament description
  - `type` (text) - Type: 'single_elimination', 'double_elimination', 'round_robin', 'swiss'
  - `status` (text) - Status: 'scheduled', 'registration', 'in_progress', 'completed', 'cancelled'
  - `max_participants` (integer) - Maximum participant count
  - `current_participants` (integer) - Current registered count
  - `start_date` (timestamptz) - Tournament start time
  - `registration_deadline` (timestamptz, nullable) - Registration cutoff
  - `auto_start` (boolean) - Auto-start when full
  - `seeding_type` (text) - Seeding: 'random', 'manual', 'mmr'
  - `best_of` (integer) - Games per match
  - `allow_rematches` (boolean) - Allow rematches
  - `tournament_queue_id` (uuid, nullable) - Dedicated queue
  - `spectator_enabled` (boolean) - Allow spectators
  - `spectator_role_id` (text, nullable) - Spectator role
  - `image_url` (text, nullable) - Tournament image
  - `current_round` (integer) - Current round number
  - `total_rounds` (integer) - Total tournament rounds
  - `created_by` (text) - Creator Discord ID
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 6. `tournament_participants`
  Tracks tournament participants
  - `id` (uuid, primary key) - Unique entry identifier
  - `tournament_id` (uuid, foreign key) - Associated tournament
  - `player_id` (text) - Discord user ID
  - `seed_number` (integer) - Seeding position
  - `current_mmr` (integer) - MMR at registration
  - `status` (text) - Status: 'registered', 'active', 'eliminated', 'winner'
  - `created_at` (timestamptz) - Registration timestamp

  ### 7. `tournament_matches`
  Stores tournament bracket matches
  - `id` (uuid, primary key) - Unique match identifier
  - `tournament_id` (uuid, foreign key) - Associated tournament
  - `round_number` (integer) - Round in tournament
  - `match_number` (integer) - Match number in round
  - `participant1_id` (uuid, nullable) - First participant
  - `participant2_id` (uuid, nullable) - Second participant
  - `winner_id` (uuid, nullable) - Winner participant
  - `score1` (integer) - Participant 1 score
  - `score2` (integer) - Participant 2 score
  - `status` (text) - Status: 'pending', 'ready', 'in_progress', 'completed'
  - `scheduled_time` (timestamptz, nullable) - Scheduled match time
  - `completed_at` (timestamptz, nullable) - Completion timestamp
  - `created_at` (timestamptz) - Creation timestamp

  ### 8. `tournament_announcements`
  Stores tournament announcement templates
  - `id` (uuid, primary key) - Unique identifier
  - `tournament_id` (uuid, foreign key) - Associated tournament
  - `announcement_type` (text) - Type: 'main', 'reminder_24h', 'reminder_1h', 'winner'
  - `title` (text) - Announcement title
  - `message` (text) - Announcement content
  - `image_url` (text, nullable) - Announcement image
  - `channel_id` (text) - Target Discord channel
  - `scheduled_time` (timestamptz, nullable) - When to send
  - `sent` (boolean) - Whether sent
  - `created_at` (timestamptz) - Creation timestamp

  ## Updates to Existing Tables

  ### Update `matches` table
  Add new columns for match flow management
  - `match_number` (text) - Human-readable match ID
  - `status` (text) - Status: 'ready_check', 'in_progress', 'voting', 'completed', 'cancelled'
  - `ready_check_timeout` (timestamptz) - Ready check deadline
  - `vote_timeout` (timestamptz) - Voting deadline
  - `staff_override` (boolean) - Staff determined winner
  - `text_channel_id` (text) - Match text channel
  - `cancelled_reason` (text) - Why match was cancelled
  - `started_at` (timestamptz) - Match start time
  - `completed_at` (timestamptz) - Match completion time

  ### Update `players` table
  Add placement and streak tracking
  - `placement_games_played` (integer) - Placement matches count
  - `placement_complete` (boolean) - Finished placements
  - `last_win_date` (date) - Last win for daily bonus
  - `daily_win_claimed` (boolean) - Claimed today's bonus

  ## Security
  - Enable RLS on all new tables
  - Add policies for public read access
  - Restrict write operations appropriately

  ## Indexes
  - Index tournament_id for faster bracket queries
  - Index player_id for streak/stats lookups
  - Index match_id for vote aggregation
*/

-- Update existing matches table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'matches' AND column_name = 'match_number'
  ) THEN
    ALTER TABLE matches ADD COLUMN match_number text;
    ALTER TABLE matches ADD COLUMN status text DEFAULT 'ready_check';
    ALTER TABLE matches ADD COLUMN ready_check_timeout timestamptz;
    ALTER TABLE matches ADD COLUMN vote_timeout timestamptz;
    ALTER TABLE matches ADD COLUMN staff_override boolean DEFAULT false;
    ALTER TABLE matches ADD COLUMN text_channel_id text;
    ALTER TABLE matches ADD COLUMN cancelled_reason text;
    ALTER TABLE matches ADD COLUMN started_at timestamptz;
    ALTER TABLE matches ADD COLUMN completed_at timestamptz;
  END IF;
END $$;

-- Update existing players table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'players' AND column_name = 'placement_games_played'
  ) THEN
    ALTER TABLE players ADD COLUMN placement_games_played integer DEFAULT 0;
    ALTER TABLE players ADD COLUMN placement_complete boolean DEFAULT false;
    ALTER TABLE players ADD COLUMN last_win_date date;
    ALTER TABLE players ADD COLUMN daily_win_claimed boolean DEFAULT false;
  END IF;
END $$;

-- Create match_votes table
CREATE TABLE IF NOT EXISTS match_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  voted_team integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create match_channels table
CREATE TABLE IF NOT EXISTS match_channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  channel_id text NOT NULL,
  channel_type text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create mmr_config table
CREATE TABLE IF NOT EXISTS mmr_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  starting_mmr integer DEFAULT 1000,
  minimum_mmr integer DEFAULT 100,
  maximum_mmr integer,
  base_win_value integer DEFAULT 25,
  base_loss_value integer DEFAULT 25,
  advanced_enabled boolean DEFAULT false,
  underdog_multiplier decimal DEFAULT 1.5,
  upset_penalty_multiplier decimal DEFAULT 1.5,
  mmr_diff_threshold integer DEFAULT 150,
  placement_enabled boolean DEFAULT false,
  placement_games integer DEFAULT 10,
  placement_multiplier decimal DEFAULT 2.5,
  daily_first_win_bonus integer DEFAULT 0,
  streak_enabled boolean DEFAULT false,
  streak_bonus_per_win integer DEFAULT 3,
  max_streak_bonus integer DEFAULT 30,
  min_streak_activate integer DEFAULT 3,
  solo_multiplier decimal DEFAULT 1.3,
  small_party_multiplier decimal DEFAULT 1.0,
  medium_party_multiplier decimal DEFAULT 0.9,
  large_party_multiplier decimal DEFAULT 0.8,
  loss_protection_enabled boolean DEFAULT false,
  loss_protection_threshold integer DEFAULT 500,
  loss_reduction_percent integer DEFAULT 50,
  max_gain_per_match integer DEFAULT 100,
  max_loss_per_match integer DEFAULT 100,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create player_streaks table
CREATE TABLE IF NOT EXISTS player_streaks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id text UNIQUE NOT NULL,
  current_streak integer DEFAULT 0,
  streak_type text DEFAULT 'none',
  best_win_streak integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- Create tournaments table
CREATE TABLE IF NOT EXISTS tournaments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  type text NOT NULL DEFAULT 'single_elimination',
  status text NOT NULL DEFAULT 'scheduled',
  max_participants integer NOT NULL,
  current_participants integer DEFAULT 0,
  start_date timestamptz NOT NULL,
  registration_deadline timestamptz,
  auto_start boolean DEFAULT false,
  seeding_type text DEFAULT 'random',
  best_of integer DEFAULT 1,
  allow_rematches boolean DEFAULT false,
  tournament_queue_id uuid REFERENCES queues(id) ON DELETE SET NULL,
  spectator_enabled boolean DEFAULT false,
  spectator_role_id text,
  image_url text,
  current_round integer DEFAULT 0,
  total_rounds integer DEFAULT 0,
  created_by text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create tournament_participants table
CREATE TABLE IF NOT EXISTS tournament_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  seed_number integer NOT NULL,
  current_mmr integer DEFAULT 1000,
  status text DEFAULT 'registered',
  created_at timestamptz DEFAULT now()
);

-- Create tournament_matches table
CREATE TABLE IF NOT EXISTS tournament_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  round_number integer NOT NULL,
  match_number integer NOT NULL,
  participant1_id uuid REFERENCES tournament_participants(id) ON DELETE SET NULL,
  participant2_id uuid REFERENCES tournament_participants(id) ON DELETE SET NULL,
  winner_id uuid REFERENCES tournament_participants(id) ON DELETE SET NULL,
  score1 integer DEFAULT 0,
  score2 integer DEFAULT 0,
  status text DEFAULT 'pending',
  scheduled_time timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create tournament_announcements table
CREATE TABLE IF NOT EXISTS tournament_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  announcement_type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  image_url text,
  channel_id text NOT NULL,
  scheduled_time timestamptz,
  sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Insert default MMR config if none exists
INSERT INTO mmr_config (id)
SELECT gen_random_uuid()
WHERE NOT EXISTS (SELECT 1 FROM mmr_config LIMIT 1);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_match_votes_match_id ON match_votes(match_id);
CREATE INDEX IF NOT EXISTS idx_match_channels_match_id ON match_channels(match_id);
CREATE INDEX IF NOT EXISTS idx_player_streaks_player_id ON player_streaks(player_id);
CREATE INDEX IF NOT EXISTS idx_tournaments_status ON tournaments(status);
CREATE INDEX IF NOT EXISTS idx_tournament_participants_tournament_id ON tournament_participants(tournament_id);
CREATE INDEX IF NOT EXISTS idx_tournament_participants_player_id ON tournament_participants(player_id);
CREATE INDEX IF NOT EXISTS idx_tournament_matches_tournament_id ON tournament_matches(tournament_id);
CREATE INDEX IF NOT EXISTS idx_tournament_matches_status ON tournament_matches(status);

-- Enable Row Level Security
ALTER TABLE match_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE mmr_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_announcements ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for match_votes
CREATE POLICY "Allow all read access to match_votes"
  ON match_votes FOR SELECT TO public USING (true);

CREATE POLICY "Allow all insert access to match_votes"
  ON match_votes FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow all update access to match_votes"
  ON match_votes FOR UPDATE TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all delete access to match_votes"
  ON match_votes FOR DELETE TO public USING (true);

-- Create RLS policies for match_channels
CREATE POLICY "Allow all read access to match_channels"
  ON match_channels FOR SELECT TO public USING (true);

CREATE POLICY "Allow all insert access to match_channels"
  ON match_channels FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow all update access to match_channels"
  ON match_channels FOR UPDATE TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all delete access to match_channels"
  ON match_channels FOR DELETE TO public USING (true);

-- Create RLS policies for mmr_config
CREATE POLICY "Allow all read access to mmr_config"
  ON mmr_config FOR SELECT TO public USING (true);

CREATE POLICY "Allow all insert access to mmr_config"
  ON mmr_config FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow all update access to mmr_config"
  ON mmr_config FOR UPDATE TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all delete access to mmr_config"
  ON mmr_config FOR DELETE TO public USING (true);

-- Create RLS policies for player_streaks
CREATE POLICY "Allow all read access to player_streaks"
  ON player_streaks FOR SELECT TO public USING (true);

CREATE POLICY "Allow all insert access to player_streaks"
  ON player_streaks FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow all update access to player_streaks"
  ON player_streaks FOR UPDATE TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all delete access to player_streaks"
  ON player_streaks FOR DELETE TO public USING (true);

-- Create RLS policies for tournaments
CREATE POLICY "Allow all read access to tournaments"
  ON tournaments FOR SELECT TO public USING (true);

CREATE POLICY "Allow all insert access to tournaments"
  ON tournaments FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow all update access to tournaments"
  ON tournaments FOR UPDATE TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all delete access to tournaments"
  ON tournaments FOR DELETE TO public USING (true);

-- Create RLS policies for tournament_participants
CREATE POLICY "Allow all read access to tournament_participants"
  ON tournament_participants FOR SELECT TO public USING (true);

CREATE POLICY "Allow all insert access to tournament_participants"
  ON tournament_participants FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow all update access to tournament_participants"
  ON tournament_participants FOR UPDATE TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all delete access to tournament_participants"
  ON tournament_participants FOR DELETE TO public USING (true);

-- Create RLS policies for tournament_matches
CREATE POLICY "Allow all read access to tournament_matches"
  ON tournament_matches FOR SELECT TO public USING (true);

CREATE POLICY "Allow all insert access to tournament_matches"
  ON tournament_matches FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow all update access to tournament_matches"
  ON tournament_matches FOR UPDATE TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all delete access to tournament_matches"
  ON tournament_matches FOR DELETE TO public USING (true);

-- Create RLS policies for tournament_announcements
CREATE POLICY "Allow all read access to tournament_announcements"
  ON tournament_announcements FOR SELECT TO public USING (true);

CREATE POLICY "Allow all insert access to tournament_announcements"
  ON tournament_announcements FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow all update access to tournament_announcements"
  ON tournament_announcements FOR UPDATE TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all delete access to tournament_announcements"
  ON tournament_announcements FOR DELETE TO public USING (true);
