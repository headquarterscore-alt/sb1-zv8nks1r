/*
  # Add voting alert features to bot configuration

  1. New Fields
    - `anticheat_majority_timeout_enabled` (boolean) - Enable alerts for voting timeouts
    - `anticheat_majority_timeout_minutes` (integer) - Minutes before timeout alert
    - `anticheat_majority_alert_role_id` (text) - Role to alert for timeout
    - `anticheat_track_minority_votes` (boolean) - Track votes against majority
    - `anticheat_minority_alert_role_id` (text) - Role to alert for minority votes
  
  2. Notes
    - First feature: Alert if majority not reached after specified time
    - Second feature: Alert when users vote against the majority
    - Both features can be independently enabled/disabled
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'bot_configuration' AND column_name = 'anticheat_majority_timeout_enabled'
  ) THEN
    ALTER TABLE bot_configuration ADD COLUMN anticheat_majority_timeout_enabled boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'bot_configuration' AND column_name = 'anticheat_majority_timeout_minutes'
  ) THEN
    ALTER TABLE bot_configuration ADD COLUMN anticheat_majority_timeout_minutes integer DEFAULT 5;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'bot_configuration' AND column_name = 'anticheat_majority_alert_role_id'
  ) THEN
    ALTER TABLE bot_configuration ADD COLUMN anticheat_majority_alert_role_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'bot_configuration' AND column_name = 'anticheat_track_minority_votes'
  ) THEN
    ALTER TABLE bot_configuration ADD COLUMN anticheat_track_minority_votes boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'bot_configuration' AND column_name = 'anticheat_minority_alert_role_id'
  ) THEN
    ALTER TABLE bot_configuration ADD COLUMN anticheat_minority_alert_role_id text;
  END IF;
END $$;