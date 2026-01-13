-- ============================================================================
-- REMOVE ALL FOREIGN KEY CONSTRAINTS FROM zoho_product_mapping
-- ============================================================================

-- Drop any existing foreign key constraints
ALTER TABLE zoho_product_mapping 
  DROP CONSTRAINT IF EXISTS zoho_product_mapping_inventory_product_id_fkey;

ALTER TABLE zoho_product_mapping 
  DROP CONSTRAINT IF EXISTS zoho_product_mapping_location_id_fkey;

ALTER TABLE zoho_product_mapping 
  DROP CONSTRAINT IF EXISTS zoho_product_mapping_product_id_fkey;

ALTER TABLE zoho_product_mapping 
  DROP CONSTRAINT IF EXISTS fk_product_id;

ALTER TABLE zoho_product_mapping 
  DROP CONSTRAINT IF EXISTS fk_location_id;

-- Verify no constraints remain
SELECT 
  conname AS constraint_name,
  contype AS constraint_type,
  pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conrelid = 'zoho_product_mapping'::regclass;

-- Verify column types are TEXT
SELECT 
  column_name,
  data_type,
  udt_name
FROM information_schema.columns
WHERE table_name = 'zoho_product_mapping'
  AND column_name IN ('inventory_product_id', 'location_id')
ORDER BY ordinal_position;
