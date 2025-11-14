/*
  # Economy System, Teams, and Challenges

  ## Overview
  Extends CoreBot with wallet system, transactions, quests, bounties, teams (party system),
  and direct challenge functionality for Phase 1 and Phase 2 features.

  ## New Tables

  ### 1. `wallets`
  Stores user wallet balances
  - `id` (uuid, primary key) - Unique wallet identifier
  - `player_id` (text, unique) - Discord user ID
  - `balance` (integer) - Current wallet balance (in points/coins)
  - `lifetime_earned` (integer) - Total earned all-time
  - `lifetime_spent` (integer) - Total spent all-time
  - `created_at` (timestamptz) - Wallet creation
  - `updated_at` (timestamptz) - Last update

  ### 2. `transactions`
  Logs all wallet transactions
  - `id` (uuid, primary key) - Unique transaction identifier
  - `wallet_id` (uuid, foreign key) - Associated wallet
  - `transaction_type` (text) - Type: 'quest_reward', 'wager_win', 'wager_loss', 'bet_win', 'bet_loss', 'bounty_reward', 'admin_adjustment', 'salary'
  - `amount` (integer) - Transaction amount (positive or negative)
  - `balance_after` (integer) - Balance after transaction
  - `description` (text) - Transaction description
  - `related_entity_id` (uuid, nullable) - Related quest/wager/bet ID
  - `created_at` (timestamptz) - Transaction timestamp

  ### 3. `quests`
  Quest definitions
  - `id` (uuid, primary key) - Unique quest identifier
  - `title` (text) - Quest title
  - `description` (text) - Quest description
  - `quest_type` (text) - Type: 'daily', 'weekly', 'seasonal', 'one_time', 'team'
  - `requirement_type` (text) - Requirement: 'wins', 'matches', 'win_streak', 'specific_queue', 'team_matches'
  - `requirement_value` (integer) - Target value to complete
  - `requirement_queue_id` (uuid, nullable) - Specific queue if required
  - `reward_amount` (integer) - Reward points
  - `is_active` (boolean) - Currently active
  - `reset_schedule` (text, nullable) - When to reset: 'daily', 'weekly', 'monthly'
  - `expires_at` (timestamptz, nullable) - Expiration time
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update

  ### 4. `player_quest_progress`
  Tracks individual player quest progress
  - `id` (uuid, primary key) - Unique identifier
  - `quest_id` (uuid, foreign key) - Associated quest
  - `player_id` (text) - Discord user ID
  - `current_progress` (integer) - Current progress value
  - `is_completed` (boolean) - Quest completed
  - `completed_at` (timestamptz, nullable) - Completion timestamp
  - `reward_claimed` (boolean) - Reward claimed
  - `created_at` (timestamptz) - Started timestamp
  - `updated_at` (timestamptz) - Last progress update

  ### 5. `bounties`
  Bounty system for player challenges
  - `id` (uuid, primary key) - Unique bounty identifier
  - `target_player_id` (text) - Target player Discord ID
  - `placed_by_player_id` (text) - Player who placed bounty
  - `reward_amount` (integer) - Bounty reward
  - `description` (text) - Bounty description
  - `status` (text) - Status: 'active', 'claimed', 'expired', 'cancelled'
  - `claimed_by_player_id` (text, nullable) - Who claimed it
  - `proof_match_id` (uuid, nullable) - Match proving claim
  - `expires_at` (timestamptz) - Expiration time
  - `claimed_at` (timestamptz, nullable) - Claim timestamp
  - `created_at` (timestamptz) - Creation timestamp

  ### 6. `teams`
  Team/party system (renamed from party to avoid SQL keyword)
  - `id` (uuid, primary key) - Unique team identifier
  - `team_name` (text) - Team name
  - `captain_id` (text) - Captain Discord user ID
  - `max_members` (integer) - Maximum team size (default 5)
  - `is_official` (boolean) - Official competitive team
  - `status` (text) - Status: 'active', 'inactive', 'disbanded'
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update

  ### 7. `team_members`
  Team membership tracking
  - `id` (uuid, primary key) - Unique identifier
  - `team_id` (uuid, foreign key) - Associated team
  - `player_id` (text) - Discord user ID
  - `role` (text) - Role: 'captain', 'member'
  - `joined_at` (timestamptz) - Join timestamp
  - `created_at` (timestamptz) - Creation timestamp

  ### 8. `team_invitations`
  Team invitation tracking
  - `id` (uuid, primary key) - Unique identifier
  - `team_id` (uuid, foreign key) - Associated team
  - `invited_player_id` (text) - Invited player Discord ID
  - `invited_by_player_id` (text) - Who sent invitation
  - `status` (text) - Status: 'pending', 'accepted', 'declined', 'expired'
  - `expires_at` (timestamptz) - Expiration time
  - `responded_at` (timestamptz, nullable) - Response timestamp
  - `created_at` (timestamptz) - Creation timestamp

  ### 9. `challenges`
  Direct challenge system
  - `id` (uuid, primary key) - Unique challenge identifier
  - `challenger_team_id` (uuid, nullable) - Challenging team (if team challenge)
  - `challenger_player_id` (text, nullable) - Challenging player (if solo)
  - `challenged_team_id` (uuid, nullable) - Challenged team
  - `challenged_player_id` (text, nullable) - Challenged player
  - `queue_id` (uuid, foreign key) - Queue to play in
  - `wager_amount` (integer) - Wager amount (0 for no wager)
  - `status` (text) - Status: 'pending', 'accepted', 'declined', 'completed', 'cancelled'
  - `match_id` (uuid, nullable) - Resulting match if completed
  - `expires_at` (timestamptz) - Expiration time
  - `accepted_at` (timestamptz, nullable) - Acceptance timestamp
  - `completed_at` (timestamptz, nullable) - Completion timestamp
  - `created_at` (timestamptz) - Creation timestamp

  ### 10. `wagers`
  Match wager tracking
  - `id` (uuid, primary key) - Unique wager identifier
  - `match_id` (uuid, foreign key) - Associated match
  - `total_pot` (integer) - Total wager pot
  - `house_fee_percent` (integer) - House fee percentage (0-100)
  - `house_fee_amount` (integer) - Calculated house fee
  - `payout_amount` (integer) - Amount to distribute to winners
  - `status` (text) - Status: 'pending', 'paid_out', 'refunded'
  - `paid_out_at` (timestamptz, nullable) - Payout timestamp
  - `created_at` (timestamptz) - Creation timestamp

  ### 11. `wager_participants`
  Tracks individual wager participation
  - `id` (uuid, primary key) - Unique identifier
  - `wager_id` (uuid, foreign key) - Associated wager
  - `player_id` (text) - Discord user ID
  - `wager_amount` (integer) - Amount wagered
  - `team_number` (integer) - Team assignment
  - `payout_amount` (integer) - Payout received (0 if lost)
  - `created_at` (timestamptz) - Creation timestamp

  ## Security
  - Enable RLS on all tables
  - Add policies for public access (tighten in production)

  ## Indexes
  - Index player_id for wallet/transaction lookups
  - Index quest_id for progress tracking
  - Index team_id for membership queries
  - Index status fields for filtering active items
*/

-- Create wallets table
CREATE TABLE IF NOT EXISTS wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id text UNIQUE NOT NULL,
  balance integer DEFAULT 0,
  lifetime_earned integer DEFAULT 0,
  lifetime_spent integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id uuid NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  transaction_type text NOT NULL,
  amount integer NOT NULL,
  balance_after integer NOT NULL,
  description text NOT NULL,
  related_entity_id uuid,
  created_at timestamptz DEFAULT now()
);

-- Create quests table
CREATE TABLE IF NOT EXISTS quests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  quest_type text NOT NULL DEFAULT 'daily',
  requirement_type text NOT NULL,
  requirement_value integer NOT NULL,
  requirement_queue_id uuid REFERENCES queues(id) ON DELETE SET NULL,
  reward_amount integer NOT NULL,
  is_active boolean DEFAULT true,
  reset_schedule text,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create player_quest_progress table
CREATE TABLE IF NOT EXISTS player_quest_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quest_id uuid NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  current_progress integer DEFAULT 0,
  is_completed boolean DEFAULT false,
  completed_at timestamptz,
  reward_claimed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(quest_id, player_id)
);

-- Create bounties table
CREATE TABLE IF NOT EXISTS bounties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_player_id text NOT NULL,
  placed_by_player_id text NOT NULL,
  reward_amount integer NOT NULL,
  description text NOT NULL,
  status text DEFAULT 'active',
  claimed_by_player_id text,
  proof_match_id uuid REFERENCES matches(id) ON DELETE SET NULL,
  expires_at timestamptz NOT NULL,
  claimed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create teams table
CREATE TABLE IF NOT EXISTS teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_name text NOT NULL,
  captain_id text NOT NULL,
  max_members integer DEFAULT 5,
  is_official boolean DEFAULT false,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create team_members table
CREATE TABLE IF NOT EXISTS team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  role text DEFAULT 'member',
  joined_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(team_id, player_id)
);

-- Create team_invitations table
CREATE TABLE IF NOT EXISTS team_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  invited_player_id text NOT NULL,
  invited_by_player_id text NOT NULL,
  status text DEFAULT 'pending',
  expires_at timestamptz NOT NULL,
  responded_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create challenges table
CREATE TABLE IF NOT EXISTS challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenger_team_id uuid REFERENCES teams(id) ON DELETE CASCADE,
  challenger_player_id text,
  challenged_team_id uuid REFERENCES teams(id) ON DELETE CASCADE,
  challenged_player_id text,
  queue_id uuid NOT NULL REFERENCES queues(id) ON DELETE CASCADE,
  wager_amount integer DEFAULT 0,
  status text DEFAULT 'pending',
  match_id uuid REFERENCES matches(id) ON DELETE SET NULL,
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create wagers table
CREATE TABLE IF NOT EXISTS wagers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  total_pot integer NOT NULL,
  house_fee_percent integer DEFAULT 10,
  house_fee_amount integer NOT NULL,
  payout_amount integer NOT NULL,
  status text DEFAULT 'pending',
  paid_out_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create wager_participants table
CREATE TABLE IF NOT EXISTS wager_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wager_id uuid NOT NULL REFERENCES wagers(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  wager_amount integer NOT NULL,
  team_number integer NOT NULL,
  payout_amount integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_wallets_player_id ON wallets(player_id);
CREATE INDEX IF NOT EXISTS idx_transactions_wallet_id ON transactions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quests_is_active ON quests(is_active);
CREATE INDEX IF NOT EXISTS idx_player_quest_progress_player_id ON player_quest_progress(player_id);
CREATE INDEX IF NOT EXISTS idx_player_quest_progress_quest_id ON player_quest_progress(quest_id);
CREATE INDEX IF NOT EXISTS idx_bounties_status ON bounties(status);
CREATE INDEX IF NOT EXISTS idx_bounties_target_player_id ON bounties(target_player_id);
CREATE INDEX IF NOT EXISTS idx_teams_status ON teams(status);
CREATE INDEX IF NOT EXISTS idx_team_members_team_id ON team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_player_id ON team_members(player_id);
CREATE INDEX IF NOT EXISTS idx_team_invitations_team_id ON team_invitations(team_id);
CREATE INDEX IF NOT EXISTS idx_team_invitations_invited_player_id ON team_invitations(invited_player_id);
CREATE INDEX IF NOT EXISTS idx_challenges_status ON challenges(status);
CREATE INDEX IF NOT EXISTS idx_wagers_match_id ON wagers(match_id);
CREATE INDEX IF NOT EXISTS idx_wager_participants_wager_id ON wager_participants(wager_id);

-- Enable Row Level Security
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_quest_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE bounties ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE wagers ENABLE ROW LEVEL SECURITY;
ALTER TABLE wager_participants ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Allow all read access to wallets"
  ON wallets FOR SELECT TO public USING (true);
CREATE POLICY "Allow all write access to wallets"
  ON wallets FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to transactions"
  ON transactions FOR SELECT TO public USING (true);
CREATE POLICY "Allow all write access to transactions"
  ON transactions FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to quests"
  ON quests FOR SELECT TO public USING (true);
CREATE POLICY "Allow all write access to quests"
  ON quests FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to player_quest_progress"
  ON player_quest_progress FOR SELECT TO public USING (true);
CREATE POLICY "Allow all write access to player_quest_progress"
  ON player_quest_progress FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to bounties"
  ON bounties FOR SELECT TO public USING (true);
CREATE POLICY "Allow all write access to bounties"
  ON bounties FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to teams"
  ON teams FOR SELECT TO public USING (true);
CREATE POLICY "Allow all write access to teams"
  ON teams FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to team_members"
  ON team_members FOR SELECT TO public USING (true);
CREATE POLICY "Allow all write access to team_members"
  ON team_members FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to team_invitations"
  ON team_invitations FOR SELECT TO public USING (true);
CREATE POLICY "Allow all write access to team_invitations"
  ON team_invitations FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to challenges"
  ON challenges FOR SELECT TO public USING (true);
CREATE POLICY "Allow all write access to challenges"
  ON challenges FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to wagers"
  ON wagers FOR SELECT TO public USING (true);
CREATE POLICY "Allow all write access to wagers"
  ON wagers FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to wager_participants"
  ON wager_participants FOR SELECT TO public USING (true);
CREATE POLICY "Allow all write access to wager_participants"
  ON wager_participants FOR ALL TO public USING (true) WITH CHECK (true);