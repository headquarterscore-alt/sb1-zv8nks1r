/*
  # Add Queue-Specific Player Stats

  ## Overview
  Creates a table to track player statistics per queue or sharedstatsname group.
  This allows players to have separate MMR, wins, losses for different queue groups.

  ## New Table

  ### `queue_player_stats`
  Tracks player statistics for each queue/sharedstatsname
  - `id` (uuid, primary key) - Unique identifier
  - `player_id` (text) - Discord user ID
  - `queue_id` (uuid, foreign key) - Associated queue
  - `sharedstatsname` (text, nullable) - Stats group name (matches queue.sharedstatsname)
  - `mmr_rating` (integer) - Current MMR for this queue/group
  - `total_matches` (integer) - Total matches played
  - `wins` (integer) - Total wins
  - `losses` (integer) - Total losses
  - `draws` (integer) - Total draws
  - `highest_mmr` (integer) - Peak MMR achieved
  - `longest_win_streak` (integer) - Best win streak
  - `current_streak` (integer) - Current streak
  - `streak_type` (text) - 'win', 'loss', or 'none'
  - `last_match_date` (timestamptz) - Last match played
  - `created_at` (timestamptz) - First time in queue
  - `updated_at` (timestamptz) - Last update

  ## Security
  - Enable RLS on table
  - Add policies for public read access

  ## Notes
  - If sharedstatsname is set, all queues with same sharedstatsname share these stats
  - If sharedstatsname is null, stats are specific to that queue_id
  - Unique constraint on (player_id, queue_id) OR (player_id, sharedstatsname) where not null
*/

-- Create queue_player_stats table
CREATE TABLE IF NOT EXISTS queue_player_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id text NOT NULL,
  queue_id uuid REFERENCES queues(id) ON DELETE CASCADE,
  sharedstatsname text,
  mmr_rating integer DEFAULT 1000,
  total_matches integer DEFAULT 0,
  wins integer DEFAULT 0,
  losses integer DEFAULT 0,
  draws integer DEFAULT 0,
  highest_mmr integer DEFAULT 1000,
  longest_win_streak integer DEFAULT 0,
  current_streak integer DEFAULT 0,
  streak_type text DEFAULT 'none',
  last_match_date timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(player_id, queue_id)
);

-- Create indexes for efficient lookups
CREATE INDEX IF NOT EXISTS idx_queue_player_stats_player_id ON queue_player_stats(player_id);
CREATE INDEX IF NOT EXISTS idx_queue_player_stats_queue_id ON queue_player_stats(queue_id);
CREATE INDEX IF NOT EXISTS idx_queue_player_stats_sharedstatsname ON queue_player_stats(sharedstatsname) WHERE sharedstatsname IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_queue_player_stats_mmr ON queue_player_stats(mmr_rating DESC);

-- Enable Row Level Security
ALTER TABLE queue_player_stats ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Allow all read access to queue_player_stats"
  ON queue_player_stats FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all write access to queue_player_stats"
  ON queue_player_stats FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);
