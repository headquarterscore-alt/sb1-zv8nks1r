/*
  # Add SharedStatsName to Queues

  1. Changes
    - Add `sharedstatsname` column to `queues` table
      - Nullable text field for grouping queues that share player statistics
      - Allows flexible stat sharing across queues (e.g., "EU-Ranked", "Season-3", "Casual")
      - Players with the same sharedstatsname share MMR and match history

  2. Notes
    - Optional field - queues can exist without a sharedstatsname
    - Multiple queues can have the same sharedstatsname
    - Used for filtering and stat aggregation
*/

-- Add sharedstatsname column to queues table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'queues' AND column_name = 'sharedstatsname'
  ) THEN
    ALTER TABLE queues ADD COLUMN sharedstatsname text;
  END IF;
END $$;

-- Create index for efficient filtering
CREATE INDEX IF NOT EXISTS idx_queues_sharedstatsname ON queues(sharedstatsname) WHERE sharedstatsname IS NOT NULL;