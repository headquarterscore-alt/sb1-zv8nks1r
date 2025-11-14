/*
  # Remaining Phase 2-4 Features

  1. New Tables
    - `betting_markets`
      - Sports betting markets for league matches
      - Different bet types and odds
    - `user_bets`
      - Individual user bets on markets
      - Tracks stake, potential payout, status
    - `bounty_claims`
      - Tracks bounty claim attempts and completions (extends existing bounties table)
    - `automation_rules`
      - Recurring event automation scheduling
      - Cron-style scheduling with conditions
    - `automation_history`
      - Execution history of automation rules
    - `activity_logs`
      - Comprehensive activity logging system
      - User actions, system events, errors
    - `shop_items`
      - Economy shop items
      - Prices, stock, categories

  2. Security
    - Enable RLS on all new tables
    - Policies for public access (matching existing patterns)

  3. Performance
    - Indexes on foreign keys
    - Indexes on commonly queried columns (status, timestamps)
*/

-- Betting markets table
CREATE TABLE IF NOT EXISTS betting_markets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid REFERENCES matches(id) ON DELETE CASCADE,
  market_type text NOT NULL DEFAULT 'match_winner',
  name text NOT NULL,
  description text,
  odds jsonb DEFAULT '{}',
  status text NOT NULL DEFAULT 'open',
  total_pool decimal(10,2) DEFAULT 0,
  result jsonb,
  opens_at timestamptz DEFAULT now(),
  closes_at timestamptz,
  settled_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_betting_markets_match ON betting_markets(match_id);
CREATE INDEX IF NOT EXISTS idx_betting_markets_status ON betting_markets(status);

ALTER TABLE betting_markets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all read access to betting_markets"
  ON betting_markets FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to betting_markets"
  ON betting_markets FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to betting_markets"
  ON betting_markets FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to betting_markets"
  ON betting_markets FOR DELETE
  TO public
  USING (true);

-- User bets table
CREATE TABLE IF NOT EXISTS user_bets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id uuid NOT NULL REFERENCES betting_markets(id) ON DELETE CASCADE,
  user_id text NOT NULL,
  selection text NOT NULL,
  stake decimal(10,2) NOT NULL,
  odds decimal(5,2) NOT NULL,
  potential_payout decimal(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  payout decimal(10,2),
  placed_at timestamptz DEFAULT now(),
  settled_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_user_bets_market ON user_bets(market_id);
CREATE INDEX IF NOT EXISTS idx_user_bets_user ON user_bets(user_id);
CREATE INDEX IF NOT EXISTS idx_user_bets_status ON user_bets(status);

ALTER TABLE user_bets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all read access to user_bets"
  ON user_bets FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to user_bets"
  ON user_bets FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to user_bets"
  ON user_bets FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to user_bets"
  ON user_bets FOR DELETE
  TO public
  USING (true);

-- Bounty claims table (extends existing bounties)
CREATE TABLE IF NOT EXISTS bounty_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bounty_id uuid NOT NULL REFERENCES bounties(id) ON DELETE CASCADE,
  hunter_id text NOT NULL,
  match_id uuid REFERENCES matches(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending',
  proof jsonb DEFAULT '{}',
  verified_by text,
  claimed_at timestamptz DEFAULT now(),
  verified_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_bounty_claims_bounty ON bounty_claims(bounty_id);
CREATE INDEX IF NOT EXISTS idx_bounty_claims_hunter ON bounty_claims(hunter_id);
CREATE INDEX IF NOT EXISTS idx_bounty_claims_status ON bounty_claims(status);

ALTER TABLE bounty_claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all read access to bounty_claims"
  ON bounty_claims FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to bounty_claims"
  ON bounty_claims FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to bounty_claims"
  ON bounty_claims FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to bounty_claims"
  ON bounty_claims FOR DELETE
  TO public
  USING (true);

-- Automation rules table
CREATE TABLE IF NOT EXISTS automation_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  event_type text NOT NULL,
  schedule_type text NOT NULL DEFAULT 'cron',
  schedule_config jsonb DEFAULT '{}',
  action_type text NOT NULL,
  action_config jsonb DEFAULT '{}',
  conditions jsonb DEFAULT '{}',
  is_active boolean DEFAULT true,
  last_run_at timestamptz,
  next_run_at timestamptz,
  created_by text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_automation_rules_active ON automation_rules(is_active);
CREATE INDEX IF NOT EXISTS idx_automation_rules_next_run ON automation_rules(next_run_at);

ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all read access to automation_rules"
  ON automation_rules FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to automation_rules"
  ON automation_rules FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to automation_rules"
  ON automation_rules FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to automation_rules"
  ON automation_rules FOR DELETE
  TO public
  USING (true);

-- Automation history table
CREATE TABLE IF NOT EXISTS automation_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_id uuid NOT NULL REFERENCES automation_rules(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'success',
  result jsonb DEFAULT '{}',
  error_message text,
  execution_time_ms integer,
  executed_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_automation_history_rule ON automation_history(rule_id);
CREATE INDEX IF NOT EXISTS idx_automation_history_executed ON automation_history(executed_at);

ALTER TABLE automation_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all read access to automation_history"
  ON automation_history FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to automation_history"
  ON automation_history FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to automation_history"
  ON automation_history FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to automation_history"
  ON automation_history FOR DELETE
  TO public
  USING (true);

-- Activity logs table
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text,
  action text NOT NULL,
  category text NOT NULL DEFAULT 'general',
  severity text NOT NULL DEFAULT 'info',
  details jsonb DEFAULT '{}',
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_category ON activity_logs(category);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all read access to activity_logs"
  ON activity_logs FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to activity_logs"
  ON activity_logs FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to activity_logs"
  ON activity_logs FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to activity_logs"
  ON activity_logs FOR DELETE
  TO public
  USING (true);

-- Shop items table
CREATE TABLE IF NOT EXISTS shop_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'cosmetic',
  price decimal(10,2) NOT NULL,
  stock integer,
  is_limited boolean DEFAULT false,
  requirements jsonb DEFAULT '{}',
  effects jsonb DEFAULT '{}',
  image_url text,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_shop_items_category ON shop_items(category);
CREATE INDEX IF NOT EXISTS idx_shop_items_available ON shop_items(is_available);

ALTER TABLE shop_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all read access to shop_items"
  ON shop_items FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all insert access to shop_items"
  ON shop_items FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all update access to shop_items"
  ON shop_items FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete access to shop_items"
  ON shop_items FOR DELETE
  TO public
  USING (true);