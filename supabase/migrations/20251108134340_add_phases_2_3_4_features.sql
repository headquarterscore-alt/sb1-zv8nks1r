/*
  # Phases 2, 3, 4 Features

  ## Overview
  Adds comprehensive tables for gambling/competition features (wagers, betting),
  automation system, stats/analytics, activity logs, league enhancements, and shop system.

  ## New Tables

  ### Phase 2: Gambling & Competition

  #### 1. `wagers`
  Player vs player wagers
  - `id` (uuid, primary key)
  - `player1_id` (text) - First player Discord ID
  - `player2_id` (text) - Second player Discord ID
  - `amount` (integer) - Wager amount in coins
  - `status` (text) - 'waiting', 'in_progress', 'completed', 'cancelled'
  - `winner_id` (text, nullable) - Winner Discord ID
  - `match_id` (uuid, nullable) - Related match
  - `created_at` (timestamptz)
  - `completed_at` (timestamptz, nullable)

  #### 2. `league_matches`
  Scheduled league matches for betting
  - `id` (uuid, primary key)
  - `season_id` (uuid, foreign key) - Associated league season
  - `team_a_id` (uuid, foreign key) - First team
  - `team_b_id` (uuid, foreign key) - Second team
  - `scheduled_time` (timestamptz) - Match scheduled time
  - `actual_start_time` (timestamptz, nullable)
  - `status` (text) - 'scheduled', 'in_progress', 'completed', 'cancelled'
  - `winner_team_id` (uuid, nullable)
  - `score_team_a` (integer, nullable)
  - `score_team_b` (integer, nullable)
  - `prize_pool` (integer) - Prize pool amount
  - `created_at` (timestamptz)
  - `completed_at` (timestamptz, nullable)

  #### 3. `bets`
  User bets on league matches
  - `id` (uuid, primary key)
  - `match_id` (uuid, foreign key) - Associated match
  - `player_id` (text) - Discord user ID
  - `bet_on_team_id` (uuid, foreign key) - Team bet on
  - `amount` (integer) - Bet amount
  - `odds` (numeric) - Odds at time of bet
  - `potential_win` (integer) - Potential winnings
  - `status` (text) - 'pending', 'won', 'lost', 'cancelled'
  - `payout_amount` (integer, nullable) - Actual payout
  - `placed_at` (timestamptz)
  - `resolved_at` (timestamptz, nullable)

  #### 4. `bounty_posters`
  Track multiple contributors to a bounty
  - `id` (uuid, primary key)
  - `bounty_id` (uuid, foreign key) - Associated bounty
  - `poster_player_id` (text) - Player who contributed
  - `amount` (integer) - Amount contributed
  - `is_anonymous` (boolean) - Anonymous contribution
  - `created_at` (timestamptz)

  ### Phase 3: Automation & Monitoring

  #### 5. `automations`
  Recurring event automations
  - `id` (uuid, primary key)
  - `name` (text) - Automation name
  - `type` (text) - 'tournament', 'casual_event', 'championship'
  - `linked_queue_id` (uuid, nullable, foreign key) - Associated queue
  - `schedule_type` (text) - 'daily', 'weekly', 'monthly'
  - `schedule_days` (text[]) - Days to run (e.g., ['Monday', 'Friday'])
  - `schedule_time` (time) - Time to run
  - `timezone` (text) - Timezone
  - `status` (text) - 'active', 'paused'
  - `phase_announcement` (boolean) - Send announcements
  - `phase_announcement_days` (integer) - Days before to announce
  - `phase_reminder` (boolean) - Send reminders
  - `phase_reminder_days` (integer) - Days before to remind
  - `phase_auto_start` (boolean) - Auto-start event
  - `phase_auto_post_results` (boolean) - Auto-post results
  - `next_run_at` (timestamptz) - Next scheduled run
  - `last_run_at` (timestamptz, nullable) - Last run time
  - `total_runs` (integer) - Total times run
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  #### 6. `activity_logs`
  System activity and audit logs
  - `id` (uuid, primary key)
  - `timestamp` (timestamptz) - When event occurred
  - `category` (text) - 'match_results', 'config_changes', 'player_actions', 'economy', 'bets', 'bounties', 'wagers', 'admin_actions', 'system_errors'
  - `action` (text) - Action performed
  - `user_id` (text, nullable) - User who performed action
  - `details` (text) - Detailed description
  - `severity` (text) - 'info', 'warning', 'error', 'success'
  - `metadata` (jsonb, nullable) - Additional structured data
  - `created_at` (timestamptz)

  ### Phase 1 Enhancements: Leagues

  #### 7. `league_teams`
  Official teams in league system
  - `id` (uuid, primary key)
  - `name` (text) - Team name
  - `logo` (text, nullable) - Team logo/emoji
  - `captain_id` (text) - Captain Discord ID
  - `avg_mmr` (integer) - Average team MMR
  - `status` (text) - 'active', 'looking', 'inactive'
  - `salary_pool` (integer) - Team salary in coins
  - `wins` (integer) - Total wins
  - `losses` (integer) - Total losses
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  #### 8. `league_team_members`
  League team roster
  - `id` (uuid, primary key)
  - `team_id` (uuid, foreign key) - Associated team
  - `player_id` (text) - Discord user ID
  - `position` (text, nullable) - Position/role
  - `joined_at` (timestamptz)
  - `created_at` (timestamptz)

  ### Phase 1 Enhancements: Economy

  #### 9. `shop_items`
  Shop items for purchase
  - `id` (uuid, primary key)
  - `name` (text) - Item name
  - `description` (text) - Item description
  - `icon` (text, nullable) - Item icon/emoji
  - `item_type` (text) - 'role', 'badge', 'perk', 'cosmetic'
  - `price` (integer) - Price in coins
  - `stock` (integer, nullable) - Available stock (null = unlimited)
  - `is_available` (boolean) - Currently available
  - `total_purchases` (integer) - Total times purchased
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  #### 10. `shop_purchases`
  Track shop purchases
  - `id` (uuid, primary key)
  - `item_id` (uuid, foreign key) - Purchased item
  - `player_id` (text) - Discord user ID
  - `price_paid` (integer) - Price at time of purchase
  - `purchased_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Authenticated users can read most data
  - Only admins can modify most data (enforced at application level)
*/

-- ============================================================================
-- PHASE 2: GAMBLING & COMPETITION
-- ============================================================================

-- Wagers table
CREATE TABLE IF NOT EXISTS wagers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player1_id text NOT NULL,
  player2_id text NOT NULL,
  amount integer NOT NULL CHECK (amount > 0),
  status text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'in_progress', 'completed', 'cancelled')),
  winner_id text,
  match_id uuid,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE wagers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read wagers"
  ON wagers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to create wagers"
  ON wagers FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update wagers"
  ON wagers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_wagers_status ON wagers(status);
CREATE INDEX IF NOT EXISTS idx_wagers_players ON wagers(player1_id, player2_id);

-- League matches table
CREATE TABLE IF NOT EXISTS league_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id uuid NOT NULL REFERENCES league_seasons(id) ON DELETE CASCADE,
  team_a_id uuid NOT NULL,
  team_b_id uuid NOT NULL,
  scheduled_time timestamptz NOT NULL,
  actual_start_time timestamptz,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
  winner_team_id uuid,
  score_team_a integer,
  score_team_b integer,
  prize_pool integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE league_matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read league matches"
  ON league_matches FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to create league matches"
  ON league_matches FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update league matches"
  ON league_matches FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_league_matches_season ON league_matches(season_id);
CREATE INDEX IF NOT EXISTS idx_league_matches_status ON league_matches(status);
CREATE INDEX IF NOT EXISTS idx_league_matches_scheduled_time ON league_matches(scheduled_time);

-- Bets table
CREATE TABLE IF NOT EXISTS bets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES league_matches(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  bet_on_team_id uuid NOT NULL,
  amount integer NOT NULL CHECK (amount > 0),
  odds numeric NOT NULL CHECK (odds > 0),
  potential_win integer NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'won', 'lost', 'cancelled')),
  payout_amount integer,
  placed_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

ALTER TABLE bets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read bets"
  ON bets FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to create bets"
  ON bets FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update bets"
  ON bets FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_bets_match ON bets(match_id);
CREATE INDEX IF NOT EXISTS idx_bets_player ON bets(player_id);
CREATE INDEX IF NOT EXISTS idx_bets_status ON bets(status);

-- Bounty posters table
CREATE TABLE IF NOT EXISTS bounty_posters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bounty_id uuid NOT NULL REFERENCES bounties(id) ON DELETE CASCADE,
  poster_player_id text NOT NULL,
  amount integer NOT NULL CHECK (amount > 0),
  is_anonymous boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bounty_posters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read bounty posters"
  ON bounty_posters FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to create bounty posters"
  ON bounty_posters FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_bounty_posters_bounty ON bounty_posters(bounty_id);

-- ============================================================================
-- PHASE 3: AUTOMATION & MONITORING
-- ============================================================================

-- Automations table
CREATE TABLE IF NOT EXISTS automations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('tournament', 'casual_event', 'championship')),
  linked_queue_id uuid REFERENCES queues(id) ON DELETE SET NULL,
  schedule_type text NOT NULL CHECK (schedule_type IN ('daily', 'weekly', 'monthly')),
  schedule_days text[] NOT NULL DEFAULT '{}',
  schedule_time time NOT NULL,
  timezone text NOT NULL DEFAULT 'UTC',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
  phase_announcement boolean DEFAULT true,
  phase_announcement_days integer DEFAULT 3,
  phase_reminder boolean DEFAULT true,
  phase_reminder_days integer DEFAULT 1,
  phase_auto_start boolean DEFAULT true,
  phase_auto_post_results boolean DEFAULT true,
  next_run_at timestamptz,
  last_run_at timestamptz,
  total_runs integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE automations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read automations"
  ON automations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to create automations"
  ON automations FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update automations"
  ON automations FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to delete automations"
  ON automations FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_automations_status ON automations(status);
CREATE INDEX IF NOT EXISTS idx_automations_next_run ON automations(next_run_at);

-- Activity logs table
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp timestamptz DEFAULT now(),
  category text NOT NULL CHECK (category IN ('match_results', 'config_changes', 'player_actions', 'economy', 'bets', 'bounties', 'wagers', 'admin_actions', 'system_errors')),
  action text NOT NULL,
  user_id text,
  details text NOT NULL,
  severity text NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'error', 'success')),
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read activity logs"
  ON activity_logs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to create activity logs"
  ON activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp ON activity_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_category ON activity_logs(category);
CREATE INDEX IF NOT EXISTS idx_activity_logs_severity ON activity_logs(severity);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id);

-- ============================================================================
-- PHASE 1 ENHANCEMENTS: LEAGUES
-- ============================================================================

-- League teams table
CREATE TABLE IF NOT EXISTS league_teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo text,
  captain_id text NOT NULL,
  avg_mmr integer DEFAULT 0,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'looking', 'inactive')),
  salary_pool integer DEFAULT 0,
  wins integer DEFAULT 0,
  losses integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE league_teams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read league teams"
  ON league_teams FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to create league teams"
  ON league_teams FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update league teams"
  ON league_teams FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to delete league teams"
  ON league_teams FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_league_teams_captain ON league_teams(captain_id);
CREATE INDEX IF NOT EXISTS idx_league_teams_status ON league_teams(status);

-- League team members table
CREATE TABLE IF NOT EXISTS league_team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES league_teams(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  position text,
  joined_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(team_id, player_id)
);

ALTER TABLE league_team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read league team members"
  ON league_team_members FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to create league team members"
  ON league_team_members FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to delete league team members"
  ON league_team_members FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_league_team_members_team ON league_team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_league_team_members_player ON league_team_members(player_id);

-- Update league_matches to reference league_teams
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'league_matches_team_a_id_fkey'
  ) THEN
    ALTER TABLE league_matches
    ADD CONSTRAINT league_matches_team_a_id_fkey
    FOREIGN KEY (team_a_id) REFERENCES league_teams(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'league_matches_team_b_id_fkey'
  ) THEN
    ALTER TABLE league_matches
    ADD CONSTRAINT league_matches_team_b_id_fkey
    FOREIGN KEY (team_b_id) REFERENCES league_teams(id) ON DELETE CASCADE;
  END IF;
END $$;

-- ============================================================================
-- PHASE 1 ENHANCEMENTS: ECONOMY (SHOP)
-- ============================================================================

-- Shop items table
CREATE TABLE IF NOT EXISTS shop_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  icon text,
  item_type text NOT NULL CHECK (item_type IN ('role', 'badge', 'perk', 'cosmetic')),
  price integer NOT NULL CHECK (price >= 0),
  stock integer CHECK (stock >= 0),
  is_available boolean DEFAULT true,
  total_purchases integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE shop_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read shop items"
  ON shop_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to create shop items"
  ON shop_items FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update shop items"
  ON shop_items FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to delete shop items"
  ON shop_items FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_shop_items_type ON shop_items(item_type);
CREATE INDEX IF NOT EXISTS idx_shop_items_available ON shop_items(is_available);

-- Shop purchases table
CREATE TABLE IF NOT EXISTS shop_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES shop_items(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  price_paid integer NOT NULL,
  purchased_at timestamptz DEFAULT now()
);

ALTER TABLE shop_purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read shop purchases"
  ON shop_purchases FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to create shop purchases"
  ON shop_purchases FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_shop_purchases_item ON shop_purchases(item_id);
CREATE INDEX IF NOT EXISTS idx_shop_purchases_player ON shop_purchases(player_id);
CREATE INDEX IF NOT EXISTS idx_shop_purchases_purchased_at ON shop_purchases(purchased_at DESC);
