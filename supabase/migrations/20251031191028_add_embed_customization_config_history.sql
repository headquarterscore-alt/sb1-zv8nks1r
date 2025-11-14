/*
  # Queue Embed Customization and Configuration History

  ## Overview
  Adds embed customization, tier roles, configuration history tracking,
  and advanced MMR features to the queue system.

  ## New Tables

  ### 1. `queue_embeds`
  Stores custom embed configurations for queues
  - `id` (uuid, primary key) - Unique identifier
  - `queue_id` (uuid, foreign key) - Associated queue
  - `title` (text) - Embed title with variables
  - `description` (text) - Embed description
  - `color` (text) - Hex color code
  - `dynamic_color` (boolean) - Color based on status
  - `thumbnail_url` (text) - Thumbnail image URL
  - `image_url` (text) - Main image URL
  - `footer_text` (text) - Footer text
  - `footer_icon_url` (text) - Footer icon URL
  - `show_timestamp` (boolean) - Show timestamp
  - `fields` (jsonb) - Custom fields array
  - `buttons` (jsonb) - Button configuration
  - `template_name` (text) - Template identifier
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update

  ### 2. `queue_tier_roles`
  Automatic tier-based role assignment
  - `id` (uuid, primary key) - Unique identifier
  - `queue_id` (uuid, foreign key) - Associated queue
  - `tier_name` (text) - Tier name (SS, S, A, B, C, D)
  - `role_id` (text) - Discord role ID
  - `mmr_min` (integer) - Minimum MMR
  - `mmr_max` (integer) - Maximum MMR
  - `color` (text) - Display color
  - `sort_order` (integer) - Display order
  - `created_at` (timestamptz) - Creation timestamp

  ### 3. `queue_position_roles`
  Top position role rewards
  - `id` (uuid, primary key) - Unique identifier
  - `queue_id` (uuid, foreign key) - Associated queue
  - `role_id` (text) - Discord role ID
  - `position_type` (text) - 'top_1', 'top_3', 'top_10', 'top_25'
  - `position_count` (integer) - Number of positions
  - `created_at` (timestamptz) - Creation timestamp

  ### 4. `queue_config_history`
  Tracks all configuration changes
  - `id` (uuid, primary key) - Unique identifier
  - `queue_id` (uuid, foreign key) - Associated queue
  - `changed_by` (text) - User who made change
  - `change_reason` (text) - Reason for change
  - `changes` (jsonb) - Detailed changes object
  - `config_snapshot` (jsonb) - Full config at this point
  - `created_at` (timestamptz) - Change timestamp

  ## Updates to Existing Tables

  ### Update `queues` table with new fields
  - `icon_emoji` (text) - Queue icon/emoji
  - `region` (text) - Region (EU/NA/ASIA/Global)
  - `starting_mmr_default` (integer) - Default starting MMR
  - `starting_mmr_overrides` (jsonb) - Role-based overrides
  - `mmr_variance` (integer) - K-factor for MMR calculation
  - `underdog_bonus_enabled` (boolean) - Enable underdog bonus
  - `underdog_threshold` (integer) - MMR difference threshold
  - `underdog_bonus_amount` (integer) - Bonus MMR amount
  - `placement_enabled` (boolean) - Enable placement matches
  - `placement_games` (integer) - Number of placement games
  - `placement_kfactor_boost` (decimal) - K-factor boost percentage
  - `streak_enabled` (boolean) - Enable win streaks
  - `streak_bonus_per_win` (integer) - Bonus per win
  - `streak_max_bonus` (integer) - Maximum streak bonus
  - `streak_min_activate` (integer) - Minimum wins to activate
  - `decay_enabled` (boolean) - Enable MMR decay
  - `decay_amount` (integer) - Decay amount
  - `decay_days` (integer) - Days until decay
  - `decay_grace_days` (integer) - Grace period
  - `show_mmr_in_nickname` (boolean) - Show MMR in nickname
  - `mmr_nickname_format` (text) - Format string
  - `nickname_update_frequency` (text) - Update frequency
  - `show_tier_emoji` (boolean) - Show tier emoji
  - `min_account_age_days` (integer) - Minimum account age
  - `max_queue_time_minutes` (integer) - Auto-remove timeout
  - `require_ready_check` (boolean) - Require ready check
  - `tournament_mmr_multiplier` (decimal) - Tournament multiplier
  - `tournament_finals_bonus` (integer) - Finals bonus
  - `tournament_semis_bonus` (integer) - Semi-finals bonus
  - `auto_role_update_frequency` (text) - Role update frequency
  - `last_role_update` (timestamptz) - Last role update time

  ## Security
  - Enable RLS on all new tables
  - Add appropriate policies

  ## Indexes
  - Index queue_id for fast lookups
  - Index created_at for history queries
*/

-- Update queues table with new columns
DO $$
BEGIN
  -- Icon and region
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'icon_emoji') THEN
    ALTER TABLE queues ADD COLUMN icon_emoji text DEFAULT '🎮';
    ALTER TABLE queues ADD COLUMN region text DEFAULT 'Global';
  END IF;

  -- Starting MMR configuration
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'starting_mmr_default') THEN
    ALTER TABLE queues ADD COLUMN starting_mmr_default integer DEFAULT 400;
    ALTER TABLE queues ADD COLUMN starting_mmr_overrides jsonb DEFAULT '[]'::jsonb;
    ALTER TABLE queues ADD COLUMN mmr_variance integer DEFAULT 1600;
  END IF;

  -- Underdog bonus
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'underdog_bonus_enabled') THEN
    ALTER TABLE queues ADD COLUMN underdog_bonus_enabled boolean DEFAULT false;
    ALTER TABLE queues ADD COLUMN underdog_threshold integer DEFAULT 200;
    ALTER TABLE queues ADD COLUMN underdog_bonus_amount integer DEFAULT 4;
  END IF;

  -- Placement matches
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'placement_enabled') THEN
    ALTER TABLE queues ADD COLUMN placement_enabled boolean DEFAULT false;
    ALTER TABLE queues ADD COLUMN placement_games integer DEFAULT 5;
    ALTER TABLE queues ADD COLUMN placement_kfactor_boost decimal DEFAULT 0.25;
  END IF;

  -- Win streaks
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'streak_enabled') THEN
    ALTER TABLE queues ADD COLUMN streak_enabled boolean DEFAULT false;
    ALTER TABLE queues ADD COLUMN streak_bonus_per_win integer DEFAULT 2;
    ALTER TABLE queues ADD COLUMN streak_max_bonus integer DEFAULT 6;
    ALTER TABLE queues ADD COLUMN streak_min_activate integer DEFAULT 2;
  END IF;

  -- MMR decay
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'decay_enabled') THEN
    ALTER TABLE queues ADD COLUMN decay_enabled boolean DEFAULT false;
    ALTER TABLE queues ADD COLUMN decay_amount integer DEFAULT 20;
    ALTER TABLE queues ADD COLUMN decay_days integer DEFAULT 7;
    ALTER TABLE queues ADD COLUMN decay_grace_days integer DEFAULT 5;
  END IF;

  -- Display options
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'show_mmr_in_nickname') THEN
    ALTER TABLE queues ADD COLUMN show_mmr_in_nickname boolean DEFAULT false;
    ALTER TABLE queues ADD COLUMN mmr_nickname_format text DEFAULT '| MMR';
    ALTER TABLE queues ADD COLUMN nickname_update_frequency text DEFAULT 'real-time';
    ALTER TABLE queues ADD COLUMN show_tier_emoji boolean DEFAULT false;
  END IF;

  -- Additional requirements
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'min_account_age_days') THEN
    ALTER TABLE queues ADD COLUMN min_account_age_days integer DEFAULT 14;
    ALTER TABLE queues ADD COLUMN max_queue_time_minutes integer DEFAULT 30;
    ALTER TABLE queues ADD COLUMN require_ready_check boolean DEFAULT true;
  END IF;

  -- Tournament integration
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'tournament_mmr_multiplier') THEN
    ALTER TABLE queues ADD COLUMN tournament_mmr_multiplier decimal DEFAULT 1.0;
    ALTER TABLE queues ADD COLUMN tournament_finals_bonus integer DEFAULT 6;
    ALTER TABLE queues ADD COLUMN tournament_semis_bonus integer DEFAULT 3;
  END IF;

  -- Auto-role settings
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'queues' AND column_name = 'auto_role_update_frequency') THEN
    ALTER TABLE queues ADD COLUMN auto_role_update_frequency text DEFAULT 'real-time';
    ALTER TABLE queues ADD COLUMN last_role_update timestamptz;
  END IF;
END $$;

-- Create queue_embeds table
CREATE TABLE IF NOT EXISTS queue_embeds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id uuid UNIQUE NOT NULL REFERENCES queues(id) ON DELETE CASCADE,
  title text DEFAULT '{QUEUE_NAME}',
  description text,
  color text DEFAULT '#4f46e5',
  dynamic_color boolean DEFAULT false,
  thumbnail_url text,
  image_url text,
  footer_text text,
  footer_icon_url text,
  show_timestamp boolean DEFAULT true,
  fields jsonb DEFAULT '[]'::jsonb,
  buttons jsonb DEFAULT '[]'::jsonb,
  template_name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create queue_tier_roles table
CREATE TABLE IF NOT EXISTS queue_tier_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id uuid NOT NULL REFERENCES queues(id) ON DELETE CASCADE,
  tier_name text NOT NULL,
  role_id text NOT NULL,
  mmr_min integer NOT NULL,
  mmr_max integer NOT NULL,
  color text DEFAULT '#4f46e5',
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create queue_position_roles table
CREATE TABLE IF NOT EXISTS queue_position_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id uuid NOT NULL REFERENCES queues(id) ON DELETE CASCADE,
  role_id text NOT NULL,
  position_type text NOT NULL,
  position_count integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create queue_config_history table
CREATE TABLE IF NOT EXISTS queue_config_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id uuid NOT NULL REFERENCES queues(id) ON DELETE CASCADE,
  changed_by text NOT NULL,
  change_reason text,
  changes jsonb NOT NULL,
  config_snapshot jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_queue_embeds_queue_id ON queue_embeds(queue_id);
CREATE INDEX IF NOT EXISTS idx_queue_tier_roles_queue_id ON queue_tier_roles(queue_id);
CREATE INDEX IF NOT EXISTS idx_queue_position_roles_queue_id ON queue_position_roles(queue_id);
CREATE INDEX IF NOT EXISTS idx_queue_config_history_queue_id ON queue_config_history(queue_id);
CREATE INDEX IF NOT EXISTS idx_queue_config_history_created_at ON queue_config_history(created_at DESC);

-- Enable Row Level Security
ALTER TABLE queue_embeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_tier_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_position_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_config_history ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Allow all read access to queue_embeds"
  ON queue_embeds FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to queue_embeds"
  ON queue_embeds FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to queue_tier_roles"
  ON queue_tier_roles FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to queue_tier_roles"
  ON queue_tier_roles FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to queue_position_roles"
  ON queue_position_roles FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to queue_position_roles"
  ON queue_position_roles FOR ALL TO public USING (true) WITH CHECK (true);

CREATE POLICY "Allow all read access to queue_config_history"
  ON queue_config_history FOR SELECT TO public USING (true);

CREATE POLICY "Allow all write access to queue_config_history"
  ON queue_config_history FOR ALL TO public USING (true) WITH CHECK (true);
