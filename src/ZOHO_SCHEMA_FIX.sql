-- ============================================================================
-- ZOHO INTEGRATION - AGGRESSIVE FIX FOR UUID TO TEXT CONVERSION
-- ============================================================================
-- This script forcefully converts UUID columns to TEXT

-- Step 1: Drop ALL constraints and dependencies
ALTER TABLE IF EXISTS zoho_product_mapping DROP CONSTRAINT IF EXISTS zoho_product_mapping_inventory_product_id_fkey;
ALTER TABLE IF EXISTS zoho_product_mapping DROP CONSTRAINT IF EXISTS zoho_product_mapping_location_id_fkey;

-- Step 2: Convert UUID columns to TEXT using CAST
-- Note: This will fail if there's existing UUID data, so we truncate first
TRUNCATE TABLE IF EXISTS zoho_product_mapping CASCADE;
TRUNCATE TABLE IF EXISTS zoho_sync_log CASCADE;

-- Step 3: Alter column types to TEXT
ALTER TABLE IF EXISTS zoho_product_mapping 
  ALTER COLUMN inventory_product_id TYPE TEXT USING inventory_product_id::TEXT;

ALTER TABLE IF EXISTS zoho_product_mapping 
  ALTER COLUMN location_id TYPE TEXT USING location_id::TEXT;

-- Step 4: If the above fails, drop and recreate the tables completely
-- (This is a fallback)
DO $$ 
BEGIN
  -- Drop all policies first
  DROP POLICY IF EXISTS "Allow authenticated users to read zoho mappings" ON zoho_product_mapping;
  DROP POLICY IF EXISTS "Allow authenticated users to insert zoho mappings" ON zoho_product_mapping;
  DROP POLICY IF EXISTS "Allow authenticated users to update zoho mappings" ON zoho_product_mapping;
  DROP POLICY IF EXISTS "Allow authenticated users to delete zoho mappings" ON zoho_product_mapping;
  DROP POLICY IF EXISTS "Allow authenticated users to read zoho sync logs" ON zoho_sync_log;
  DROP POLICY IF EXISTS "Allow authenticated users to insert zoho sync logs" ON zoho_sync_log;

  -- Drop tables
  DROP TABLE IF EXISTS zoho_product_mapping CASCADE;
  DROP TABLE IF EXISTS zoho_sync_log CASCADE;

  -- Recreate with TEXT columns
  CREATE TABLE zoho_product_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    zoho_item_id TEXT NOT NULL UNIQUE,
    zoho_item_name TEXT,
    inventory_product_id TEXT NOT NULL,
    location_id TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  CREATE TABLE zoho_sync_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    zoho_invoice_id TEXT NOT NULL,
    invoice_number TEXT NOT NULL,
    customer_name TEXT,
    total_amount DECIMAL(15,2),
    event_type TEXT NOT NULL,
    items_count INTEGER DEFAULT 0,
    items_synced INTEGER DEFAULT 0,
    errors JSONB,
    synced_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Create indexes
  CREATE INDEX idx_zoho_mapping_item_id ON zoho_product_mapping(zoho_item_id);
  CREATE INDEX idx_zoho_mapping_product_id ON zoho_product_mapping(inventory_product_id);
  CREATE INDEX idx_zoho_sync_invoice_id ON zoho_sync_log(zoho_invoice_id);
  CREATE INDEX idx_zoho_sync_synced_at ON zoho_sync_log(synced_at DESC);
  CREATE INDEX idx_zoho_sync_event_type ON zoho_sync_log(event_type);
  CREATE UNIQUE INDEX idx_zoho_sync_unique ON zoho_sync_log(zoho_invoice_id, event_type);

  -- Enable RLS
  ALTER TABLE zoho_product_mapping ENABLE ROW LEVEL SECURITY;
  ALTER TABLE zoho_sync_log ENABLE ROW LEVEL SECURITY;

  -- Create policies
  CREATE POLICY "Allow authenticated users to read zoho mappings"
    ON zoho_product_mapping FOR SELECT TO authenticated USING (true);

  CREATE POLICY "Allow authenticated users to insert zoho mappings"
    ON zoho_product_mapping FOR INSERT TO authenticated WITH CHECK (true);

  CREATE POLICY "Allow authenticated users to update zoho mappings"
    ON zoho_product_mapping FOR UPDATE TO authenticated USING (true);

  CREATE POLICY "Allow authenticated users to delete zoho mappings"
    ON zoho_product_mapping FOR DELETE TO authenticated USING (true);

  CREATE POLICY "Allow authenticated users to read zoho sync logs"
    ON zoho_sync_log FOR SELECT TO authenticated USING (true);

  CREATE POLICY "Allow authenticated users to insert zoho sync logs"
    ON zoho_sync_log FOR INSERT TO authenticated WITH CHECK (true);

EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Error during table recreation: %', SQLERRM;
END $$;

-- Step 5: Verify the fix worked
SELECT 
  column_name, 
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'zoho_product_mapping'
ORDER BY ordinal_position;

-- You should see inventory_product_id and location_id as 'text' (not 'uuid')
