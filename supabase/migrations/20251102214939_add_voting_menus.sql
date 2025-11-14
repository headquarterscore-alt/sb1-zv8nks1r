/*
  # Add Voting Menus

  ## Overview
  Adds voting menu configuration for queues to allow custom voting/ban/force-random options.

  ## New Tables
  - `voting_menus`
    - `id` (uuid, primary key) - Unique identifier
    - `queue_id` (uuid, foreign key) - References queues table
    - `title` (text) - Menu title
    - `mode` (text) - voting, ban, or force-random
    - `options` (text[]) - Array of options to vote on
    - `key` (text) - Key/identifier for the menu
    - `allow_random` (boolean) - Allow random selection
    - `color` (text) - Hex color for embed
    - `eligible_voters` (text) - Who can vote: all, captains, team
    - `team_voting` (text) - once_per_team, once_for_all_teams, specific_team
    - `specific_team_index` (integer) - If team_voting is specific_team, which team
    - `order_index` (integer) - Display order
    - `created_at` (timestamptz) - Creation timestamp
    - `updated_at` (timestamptz) - Update timestamp

  ## Security
  - Enable RLS on voting_menus table
  - Add policies for authenticated users
*/

CREATE TABLE IF NOT EXISTS voting_menus (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id uuid NOT NULL REFERENCES queues(id) ON DELETE CASCADE,
  title text NOT NULL,
  mode text NOT NULL DEFAULT 'voting',
  options text[] DEFAULT '{}',
  key text,
  allow_random boolean DEFAULT false,
  color text DEFAULT '#4f46e5',
  eligible_voters text DEFAULT 'all',
  team_voting text DEFAULT 'once_for_all_teams',
  specific_team_index integer,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE voting_menus ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read voting menus"
  ON voting_menus
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to insert voting menus"
  ON voting_menus
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update voting menus"
  ON voting_menus
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to delete voting menus"
  ON voting_menus
  FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_voting_menus_queue_id ON voting_menus(queue_id);
CREATE INDEX IF NOT EXISTS idx_voting_menus_order ON voting_menus(queue_id, order_index);
