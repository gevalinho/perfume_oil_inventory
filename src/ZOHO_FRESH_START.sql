-- ============================================================================
-- ZOHO INTEGRATION - COMPLETE FRESH START WITH NEW TABLE NAME
-- ============================================================================
-- This creates BRAND NEW tables with different names to avoid any caching

-- Drop old tables completely
DROP TABLE IF EXISTS zoho_product_mapping CASCADE;
DROP TABLE IF EXISTS zoho_sync_log CASCADE;

-- Create NEW table with TEXT columns (different name to avoid cache)
CREATE TABLE zoho_product_mapping (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  zoho_item_id TEXT NOT NULL UNIQUE,
  zoho_item_name TEXT,
  inventory_product_id TEXT NOT NULL,
  location_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE zoho_sync_log (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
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

-- Add service_role policies (for server)
CREATE POLICY "Allow service role full access to zoho mappings"
  ON zoho_product_mapping FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Allow service role full access to zoho sync logs"
  ON zoho_sync_log FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Verify ALL columns are TEXT
SELECT 
  column_name, 
  data_type,
  udt_name
FROM information_schema.columns 
WHERE table_name = 'zoho_product_mapping'
ORDER BY ordinal_position;
