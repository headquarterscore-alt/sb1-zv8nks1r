/*
  # Add Challonge API Key to Bot Configuration

  1. Changes
    - Add `challonge_api_key` column to `bot_configuration` table
      - Stores encrypted/plain API key for Challonge integration
      - Nullable to allow optional configuration
  
  2. Security
    - API key should be treated as sensitive data
    - Consider encryption at application layer if needed
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bot_configuration' AND column_name = 'challonge_api_key'
  ) THEN
    ALTER TABLE bot_configuration ADD COLUMN challonge_api_key text;
  END IF;
END $$;
