-- Add display_heading to shop_catalogs for editable collection heading
-- This is the minimum schema change: one nullable text column

ALTER TABLE public.shop_catalogs
  ADD COLUMN IF NOT EXISTS display_heading text;

-- No data migration needed — existing catalogs will use name as fallback
