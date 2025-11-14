/*
  # Add embed button configuration to queue_embeds

  1. New Fields
    - `show_status_button` (boolean) - Show Status button
    - `show_leaderboard_button` (boolean) - Show Leaderboard button
  
  2. Notes
    - Status and Leaderboard buttons are optional
    - Leaderboard redirects to page filtered by queue's shared stats name
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'queue_embeds' AND column_name = 'show_status_button'
  ) THEN
    ALTER TABLE queue_embeds ADD COLUMN show_status_button boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'queue_embeds' AND column_name = 'show_leaderboard_button'
  ) THEN
    ALTER TABLE queue_embeds ADD COLUMN show_leaderboard_button boolean DEFAULT false;
  END IF;
END $$;