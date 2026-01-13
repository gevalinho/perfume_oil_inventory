-- ============================================================================
-- FINAL FIX: Completely drop and recreate zoho_product_mapping
-- This bypasses all Supabase caching issues
-- ============================================================================

-- Step 1: Drop the table completely (removes all cached metadata)
DROP TABLE IF EXISTS zoho_product_mapping CASCADE;

-- Step 2: Recreate with TEXT columns (NO UUID anywhere)
CREATE TABLE zoho_product_mapping (
  id BIGSERIAL PRIMARY KEY,
  zoho_item_id TEXT NOT NULL,
  zoho_item_name TEXT,
  inventory_product_id TEXT NOT NULL,
  location_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Unique constraint: one Zoho item maps to one inventory product at one location
  UNIQUE(zoho_item_id, location_id)
);

-- Step 3: Add indexes for performance (NO foreign keys!)
CREATE INDEX idx_zoho_product_mapping_zoho_item ON zoho_product_mapping(zoho_item_id);
CREATE INDEX idx_zoho_product_mapping_inventory_product ON zoho_product_mapping(inventory_product_id);
CREATE INDEX idx_zoho_product_mapping_location ON zoho_product_mapping(location_id);

-- Step 4: Enable Row Level Security
ALTER TABLE zoho_product_mapping ENABLE ROW LEVEL SECURITY;

-- Step 5: Create policy to allow all operations (adjust based on your auth needs)
CREATE POLICY "Allow all operations on zoho_product_mapping" 
  ON zoho_product_mapping 
  FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- Step 6: Verify the table structure
SELECT 
  column_name,
  data_type,
  udt_name,
  is_nullable
FROM information_schema.columns
WHERE table_name = 'zoho_product_mapping'
ORDER BY ordinal_position;

-- Step 7: Verify no foreign key constraints exist
SELECT 
  conname AS constraint_name,
  contype AS constraint_type,
  pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conrelid = 'zoho_product_mapping'::regclass
  AND contype = 'f'; -- 'f' means foreign key
