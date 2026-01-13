-- ============================================================================
-- ZOHO INTEGRATION - CLEAN FIX (NO DO BLOCKS)
-- ============================================================================
-- This drops everything and recreates with TEXT columns

-- Step 1: Drop all policies
DROP POLICY IF EXISTS "Allow authenticated users to read zoho mappings" ON zoho_product_mapping;
DROP POLICY IF EXISTS "Allow authenticated users to insert zoho mappings" ON zoho_product_mapping;
DROP POLICY IF EXISTS "Allow authenticated users to update zoho mappings" ON zoho_product_mapping;
DROP POLICY IF EXISTS "Allow authenticated users to delete zoho mappings" ON zoho_product_mapping;
DROP POLICY IF EXISTS "Allow authenticated users to read zoho sync logs" ON zoho_sync_log;
DROP POLICY IF EXISTS "Allow authenticated users to insert zoho sync logs" ON zoho_sync_log;

-- Step 2: Drop tables completely
DROP TABLE IF EXISTS zoho_product_mapping CASCADE;
DROP TABLE IF EXISTS zoho_sync_log CASCADE;

-- Step 3: Recreate zoho_product_mapping with TEXT columns
CREATE TABLE zoho_product_mapping (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zoho_item_id TEXT NOT NULL UNIQUE,
  zoho_item_name TEXT,
  inventory_product_id TEXT NOT NULL,
  location_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 4: Recreate zoho_sync_log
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

-- Step 5: Create indexes
CREATE INDEX idx_zoho_mapping_item_id ON zoho_product_mapping(zoho_item_id);
CREATE INDEX idx_zoho_mapping_product_id ON zoho_product_mapping(inventory_product_id);
CREATE INDEX idx_zoho_sync_invoice_id ON zoho_sync_log(zoho_invoice_id);
CREATE INDEX idx_zoho_sync_synced_at ON zoho_sync_log(synced_at DESC);
CREATE INDEX idx_zoho_sync_event_type ON zoho_sync_log(event_type);
CREATE UNIQUE INDEX idx_zoho_sync_unique ON zoho_sync_log(zoho_invoice_id, event_type);

-- Step 6: Enable RLS
ALTER TABLE zoho_product_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE zoho_sync_log ENABLE ROW LEVEL SECURITY;

-- Step 7: Create policies for zoho_product_mapping
CREATE POLICY "Allow authenticated users to read zoho mappings"
  ON zoho_product_mapping FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to insert zoho mappings"
  ON zoho_product_mapping FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update zoho mappings"
  ON zoho_product_mapping FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to delete zoho mappings"
  ON zoho_product_mapping FOR DELETE TO authenticated USING (true);

-- Step 8: Create policies for zoho_sync_log
CREATE POLICY "Allow authenticated users to read zoho sync logs"
  ON zoho_sync_log FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to insert zoho sync logs"
  ON zoho_sync_log FOR INSERT TO authenticated WITH CHECK (true);

-- Step 9: Verify the columns are TEXT
SELECT 
  column_name, 
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'zoho_product_mapping'
ORDER BY ordinal_position;
