-- Add volume metadata for Zoho product mappings
ALTER TABLE IF EXISTS zoho_product_mapping
  ADD COLUMN IF NOT EXISTS volume_per_unit NUMERIC;

ALTER TABLE IF EXISTS zoho_product_mapping
  ADD COLUMN IF NOT EXISTS volume_unit TEXT DEFAULT 'ml';

UPDATE zoho_product_mapping
SET volume_per_unit = COALESCE(volume_per_unit, 1),
    volume_unit = COALESCE(volume_unit, 'ml');
