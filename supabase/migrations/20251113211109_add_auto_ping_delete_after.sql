/*
  # Add Auto Ping Delete After Configuration

  1. New Columns
    - `auto_ping_delete_after_enabled` (boolean) - Whether to auto-delete ping messages
    - `auto_ping_delete_after_seconds` (integer) - Seconds before deleting ping message

  2. Changes
    - Add columns to queues table for auto ping delete configuration
    - Default: disabled, 60 seconds when enabled

  3. Notes
    - Helps keep channels clean by removing old ping messages
    - Common use case for notification pings that don't need to persist
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'queues' AND column_name = 'auto_ping_delete_after_enabled'
  ) THEN
    ALTER TABLE queues ADD COLUMN auto_ping_delete_after_enabled boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'queues' AND column_name = 'auto_ping_delete_after_seconds'
  ) THEN
    ALTER TABLE queues ADD COLUMN auto_ping_delete_after_seconds integer DEFAULT 60;
  END IF;
END $$;