/*
  # Add VIP Status, Uptime Tracking, Tournament Scheduling, and League Enhancements

  1. New Tables
    - `bot_status` - Tracks bot uptime and status
    - `tournament_schedule_months` - Monthly tournament configuration
    - `tournament_schedule_weeks` - Weekly tournament schedules
    - `tournament_schedule_votes` - Player votes for tournament times
    - `tournament_schedule_announcements` - Announcement templates
    - `tournament_schedule_jobs` - Scheduled automation jobs
    - `tournament_schedule_rules` - Tournament rules configuration

  2. Changes to Existing Tables
    - Add `vip_status` and `vip_until` to players table
    - Add `server_id` and `shared_league_name` to league_seasons table
    - Update tournaments table with Discord bot fields
    - Add `status` field to tournaments table for Active/Completed tracking

  3. Security
    - Enable RLS on all new tables
    - Add policies for public access (matching existing pattern)
*/

-- Bot Status Tracking
CREATE TABLE IF NOT EXISTS bot_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id text NOT NULL,
  started_at timestamptz DEFAULT now(),
  last_heartbeat timestamptz DEFAULT now(),
  status text DEFAULT 'online',
  uptime_seconds bigint DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bot_status ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to bot status"
  ON bot_status FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public write access to bot status"
  ON bot_status FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Tournament Schedule - Monthly Setup
CREATE TABLE IF NOT EXISTS tournament_schedule_months (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id text NOT NULL,
  year integer NOT NULL,
  month integer NOT NULL CHECK (month >= 1 AND month <= 12),
  polls_channel_id text,
  winners_channel_id text,
  tournament_channel_id text,
  role_id text,
  timezone text DEFAULT 'UTC',
  autogenerate_enabled boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(server_id, year, month)
);

ALTER TABLE tournament_schedule_months ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to tournament months"
  ON tournament_schedule_months FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Tournament Schedule - Weekly Configuration
CREATE TABLE IF NOT EXISTS tournament_schedule_weeks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  month_id uuid REFERENCES tournament_schedule_months(id) ON DELETE CASCADE,
  week_number integer NOT NULL CHECK (week_number >= 1 AND week_number <= 4),
  voting_open boolean DEFAULT false,
  voting_opened_at timestamptz,
  voting_duration_hours integer,
  voting_closes_at timestamptz,
  selected_date date,
  selected_time time,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  UNIQUE(month_id, week_number)
);

ALTER TABLE tournament_schedule_weeks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to tournament weeks"
  ON tournament_schedule_weeks FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Player Votes for Tournament Scheduling
CREATE TABLE IF NOT EXISTS tournament_schedule_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_id uuid REFERENCES tournament_schedule_weeks(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  preferred_dates jsonb DEFAULT '[]'::jsonb,
  preferred_times jsonb DEFAULT '[]'::jsonb,
  voted_at timestamptz DEFAULT now(),
  UNIQUE(week_id, player_id)
);

ALTER TABLE tournament_schedule_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to votes"
  ON tournament_schedule_votes FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Tournament Announcement Templates
CREATE TABLE IF NOT EXISTS tournament_schedule_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id text NOT NULL,
  announcement_type text NOT NULL,
  title text,
  message text NOT NULL,
  image_url text,
  channel_id text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(server_id, announcement_type)
);

ALTER TABLE tournament_schedule_announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to announcements"
  ON tournament_schedule_announcements FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Scheduled Jobs
CREATE TABLE IF NOT EXISTS tournament_schedule_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_id uuid REFERENCES tournament_schedule_weeks(id) ON DELETE CASCADE,
  job_type text NOT NULL,
  scheduled_for timestamptz NOT NULL,
  status text DEFAULT 'pending',
  executed_at timestamptz,
  error_message text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tournament_schedule_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to scheduled jobs"
  ON tournament_schedule_jobs FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Tournament Rules Configuration
CREATE TABLE IF NOT EXISTS tournament_schedule_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id text NOT NULL UNIQUE,
  title text,
  description text,
  channel_id text,
  rules jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE tournament_schedule_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to tournament rules"
  ON tournament_schedule_rules FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Add VIP status to players
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'players' AND column_name = 'vip_status'
  ) THEN
    ALTER TABLE players ADD COLUMN vip_status boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'players' AND column_name = 'vip_until'
  ) THEN
    ALTER TABLE players ADD COLUMN vip_until timestamptz;
  END IF;
END $$;

-- Add league enhancements to league_seasons
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'league_seasons' AND column_name = 'server_id'
  ) THEN
    ALTER TABLE league_seasons ADD COLUMN server_id text DEFAULT 'default';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'league_seasons' AND column_name = 'shared_league_name'
  ) THEN
    ALTER TABLE league_seasons ADD COLUMN shared_league_name text;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'league_seasons' AND column_name = 'status'
  ) THEN
    ALTER TABLE league_seasons ADD COLUMN status text DEFAULT 'upcoming';
  END IF;
END $$;

-- Update tournaments table with Discord bot fields
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'maximum_participants'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN maximum_participants integer;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'tournament_type'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN tournament_type text;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'auto_start_on_fill'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN auto_start_on_fill boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'auto_create_matches'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN auto_create_matches boolean DEFAULT true;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'auto_create_new_tournament'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN auto_create_new_tournament boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'team_size'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN team_size integer DEFAULT 1;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'forfeit_timer_sec'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN forfeit_timer_sec integer;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'hold_third_place_match'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN hold_third_place_match boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'details'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN details text;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'entry_price'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN entry_price integer DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'payout_fee'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN payout_fee numeric(5,2) DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'queue_id'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN queue_id uuid REFERENCES queues(id) ON DELETE SET NULL;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tournaments' AND column_name = 'status'
  ) THEN
    ALTER TABLE tournaments ADD COLUMN status text DEFAULT 'active';
  END IF;
END $$;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_bot_status_server ON bot_status(server_id);
CREATE INDEX IF NOT EXISTS idx_schedule_months_server ON tournament_schedule_months(server_id, year, month);
CREATE INDEX IF NOT EXISTS idx_schedule_weeks_month ON tournament_schedule_weeks(month_id);
CREATE INDEX IF NOT EXISTS idx_schedule_jobs_status ON tournament_schedule_jobs(status, scheduled_for);
CREATE INDEX IF NOT EXISTS idx_league_seasons_shared_name ON league_seasons(shared_league_name, status);
CREATE INDEX IF NOT EXISTS idx_players_vip ON players(vip_status, vip_until);
CREATE INDEX IF NOT EXISTS idx_tournaments_status ON tournaments(status);
