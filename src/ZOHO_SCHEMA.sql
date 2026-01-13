-- ============================================================================
-- ZOHO BOOKS INTEGRATION SCHEMA (LocalStorage Compatible) - FORCE RECREATE
-- ============================================================================
-- This schema works with localStorage-based inventory system
-- Product and location IDs are stored as TEXT instead of UUID foreign keys

-- ⚠️ STEP 1: Drop all policies first (to avoid dependency issues)
DROP POLICY IF EXISTS "Allow authenticated users to read zoho mappings" ON zoho_product_mapping;
DROP POLICY IF EXISTS "Allow authenticated users to insert zoho mappings" ON zoho_product_mapping;
DROP POLICY IF EXISTS "Allow authenticated users to update zoho mappings" ON zoho_product_mapping;
DROP POLICY IF EXISTS "Allow authenticated users to delete zoho mappings" ON zoho_product_mapping;
DROP POLICY IF EXISTS "Allow authenticated users to read zoho sync logs" ON zoho_sync_log;
DROP POLICY IF EXISTS "Allow authenticated users to insert zoho sync logs" ON zoho_sync_log;

-- ⚠️ STEP 2: Drop indexes
DROP INDEX IF EXISTS idx_zoho_mapping_item_id;
DROP INDEX IF EXISTS idx_zoho_mapping_product_id;
DROP INDEX IF EXISTS idx_zoho_sync_invoice_id;
DROP INDEX IF EXISTS idx_zoho_sync_synced_at;
DROP INDEX IF EXISTS idx_zoho_sync_event_type;
DROP INDEX IF EXISTS idx_zoho_sync_unique;

-- ⚠️ STEP 3: Drop tables
DROP TABLE IF EXISTS zoho_product_mapping CASCADE;
DROP TABLE IF EXISTS zoho_sync_log CASCADE;

-- ✅ STEP 4: Create tables with TEXT columns (not UUID foreign keys)
CREATE TABLE zoho_product_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    zoho_item_id TEXT NOT NULL UNIQUE,
    zoho_item_name TEXT,
    inventory_product_id TEXT NOT NULL,  -- LocalStorage product ID (e.g., "prod-1768231956490-3")
    location_id TEXT NOT NULL,           -- Location name (e.g., "warehouse", "store", "lab", "lekki")
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE zoho_sync_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    zoho_invoice_id TEXT NOT NULL,
    invoice_number TEXT NOT NULL,
    customer_name TEXT,
    total_amount DECIMAL(15,2),
    event_type TEXT NOT NULL, -- 'invoice.created', 'invoice.paid', 'manual_sync'
    items_count INTEGER DEFAULT 0,
    items_synced INTEGER DEFAULT 0,
    errors JSONB,
    synced_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ✅ STEP 5: Create indexes
CREATE INDEX idx_zoho_mapping_item_id ON zoho_product_mapping(zoho_item_id);
CREATE INDEX idx_zoho_mapping_product_id ON zoho_product_mapping(inventory_product_id);
CREATE INDEX idx_zoho_sync_invoice_id ON zoho_sync_log(zoho_invoice_id);
CREATE INDEX idx_zoho_sync_synced_at ON zoho_sync_log(synced_at DESC);
CREATE INDEX idx_zoho_sync_event_type ON zoho_sync_log(event_type);
CREATE UNIQUE INDEX idx_zoho_sync_unique ON zoho_sync_log(zoho_invoice_id, event_type);

-- ✅ STEP 6: Enable Row Level Security
ALTER TABLE zoho_product_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE zoho_sync_log ENABLE ROW LEVEL SECURITY;

-- ✅ STEP 7: Create RLS Policies
CREATE POLICY "Allow authenticated users to read zoho mappings"
    ON zoho_product_mapping FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Allow authenticated users to insert zoho mappings"
    ON zoho_product_mapping FOR INSERT
    TO authenticated
    WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update zoho mappings"
    ON zoho_product_mapping FOR UPDATE
    TO authenticated
    USING (true);

CREATE POLICY "Allow authenticated users to delete zoho mappings"
    ON zoho_product_mapping FOR DELETE
    TO authenticated
    USING (true);

CREATE POLICY "Allow authenticated users to read zoho sync logs"
    ON zoho_sync_log FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Allow authenticated users to insert zoho sync logs"
    ON zoho_sync_log FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- ✅ STEP 8: Add comments
COMMENT ON TABLE zoho_product_mapping IS 'Maps Zoho Books items to inventory products for auto-sync (localStorage compatible)';
COMMENT ON TABLE zoho_sync_log IS 'Audit log of all Zoho Books syncs';
COMMENT ON COLUMN zoho_product_mapping.inventory_product_id IS 'LocalStorage product ID (e.g., prod-1768231956490-3)';
COMMENT ON COLUMN zoho_product_mapping.location_id IS 'Location identifier (warehouse, store, lab, lekki)';

-- ✅ SUCCESS!
-- You should see "Success. No rows returned" if this worked correctly.
-- Now try creating a product mapping in your app!
