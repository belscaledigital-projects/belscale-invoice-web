-- ==============================================================================
-- Migration 007: Add company_logo to settings table
-- ==============================================================================
-- Allows persisting uploaded custom company logos (base64 Data URL or hosted URL)
-- across sessions and synchronizing with the central database.

ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS company_logo TEXT DEFAULT '';
