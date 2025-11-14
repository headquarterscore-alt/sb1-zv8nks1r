/*
  # Add Auto Ping Configuration

  1. New Columns
    - `auto_ping_role_id` (text) - The Discord role ID to ping when queue reaches threshold
    - `auto_ping_queue_size` (integer) - Number of players required in queue to trigger ping
    - `auto_ping_cooldown_enabled` (boolean) - Whether to rate limit pings
    - `auto_ping_cooldown_minutes` (integer) - Minutes between allowed pings
    - `last_auto_ping_time` (timestamptz) - Timestamp of last auto ping sent

  2. Changes
    - Add columns to queues table for auto ping configuration
    - Set sensible defaults (disabled, no cooldown)

  3. Notes
    - Auto ping role ID should be stored as text (Discord snowflake IDs)
    - Cooldown helps prevent spam
    - Last ping time tracks when ping was sent for rate limiting
*/

DO $$
BEGIN
  -- Add auto_ping_role_id if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'queues' AND column_name = 'auto_ping_role_id'
  ) THEN
    ALTER TABLE queues ADD COLUMN auto_ping_role_id text;
  END IF;

  -- Add auto_ping_queue_size if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'queues' AND column_name = 'auto_ping_queue_size'
  ) THEN
    ALTER TABLE queues ADD COLUMN auto_ping_queue_size integer DEFAULT 0;
  END IF;

  -- Add auto_ping_cooldown_enabled if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'queues' AND column_name = 'auto_ping_cooldown_enabled'
  ) THEN
    ALTER TABLE queues ADD COLUMN auto_ping_cooldown_enabled boolean DEFAULT false;
  END IF;

  -- Add auto_ping_cooldown_minutes if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'queues' AND column_name = 'auto_ping_cooldown_minutes'
  ) THEN
    ALTER TABLE queues ADD COLUMN auto_ping_cooldown_minutes integer DEFAULT 5;
  END IF;

  -- Add last_auto_ping_time if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'queues' AND column_name = 'last_auto_ping_time'
  ) THEN
    ALTER TABLE queues ADD COLUMN last_auto_ping_time timestamptz;
  END IF;
END $$;