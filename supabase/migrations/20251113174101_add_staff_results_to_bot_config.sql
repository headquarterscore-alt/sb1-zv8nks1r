/*
  # Add staff results channel to bot configuration

  1. Changes
    - Add `staff_results_channel_id` field to bot_configuration table
  
  2. Notes
    - This allows configuring a global staff results channel at the bot level
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'bot_configuration' AND column_name = 'staff_results_channel_id'
  ) THEN
    ALTER TABLE bot_configuration ADD COLUMN staff_results_channel_id text;
  END IF;
END $$;