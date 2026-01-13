-- ============================================================================
-- PROFRAGRANCE PERFUME INVENTORY MANAGEMENT SYSTEM
-- PostgreSQL Database Schema
-- ============================================================================
-- 
-- INSTRUCTIONS:
-- 1. Open your Supabase project dashboard
-- 2. Go to SQL Editor
-- 3. Copy and paste this entire script
-- 4. Click "Run" to execute
-- 
-- This will create all necessary tables for the inventory management system
-- ============================================================================

-- ============================================================================
-- DROP EXISTING TABLES (if any) TO START FRESH
-- ============================================================================

DROP VIEW IF EXISTS stock_summary CASCADE;

DROP TABLE IF EXISTS low_stock_alerts CASCADE;
DROP TABLE IF EXISTS zoho_sync_log CASCADE;
DROP TABLE IF EXISTS zoho_product_mapping CASCADE;
DROP TABLE IF EXISTS audit_items CASCADE;
DROP TABLE IF EXISTS audits CASCADE;
DROP TABLE IF EXISTS dispensing_records CASCADE;
DROP TABLE IF EXISTS transfers CASCADE;
DROP TABLE IF EXISTS sales CASCADE;
DROP TABLE IF EXISTS purchases CASCADE;
DROP TABLE IF EXISTS stock_levels CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS products CASCADE;

-- ============================================================================
-- CREATE TABLES
-- ============================================================================

-- Products table
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  sku TEXT,
  barcode TEXT,
  category TEXT NOT NULL,
  category_name TEXT,
  unit TEXT NOT NULL CHECK (unit IN ('KG', 'PIECES')),
  reorder_level NUMERIC DEFAULT 10,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by TEXT
);

-- Stock levels table (denormalized for performance)
CREATE TABLE stock_levels (
  product_id TEXT NOT NULL,
  location_id TEXT NOT NULL CHECK (location_id IN ('warehouse', 'store', 'lab', 'lekki')),
  quantity_on_hand NUMERIC DEFAULT 0,
  reorder_level NUMERIC DEFAULT 10,
  reorder_quantity NUMERIC DEFAULT 50,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (product_id, location_id),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Purchases table
CREATE TABLE purchases (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  location_id TEXT NOT NULL,
  quantity NUMERIC NOT NULL,
  unit_cost NUMERIC NOT NULL,
  total_cost NUMERIC NOT NULL,
  supplier TEXT,
  purchase_date TIMESTAMPTZ NOT NULL,
  reference_number TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by TEXT,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Sales table
CREATE TABLE sales (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  location_id TEXT NOT NULL,
  quantity NUMERIC NOT NULL,
  unit_price NUMERIC NOT NULL,
  total_amount NUMERIC NOT NULL,
  customer_name TEXT,
  sale_date TIMESTAMPTZ NOT NULL,
  transaction_date TIMESTAMPTZ, -- Alias for compatibility
  reference_number TEXT,
  notes TEXT,
  zoho_invoice_id TEXT,
  zoho_item_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by TEXT,
  is_synced BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Transfers table
CREATE TABLE transfers (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  from_location_id TEXT NOT NULL,
  to_location_id TEXT NOT NULL,
  quantity NUMERIC NOT NULL,
  transfer_date TIMESTAMPTZ NOT NULL,
  reference_number TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by TEXT,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Dispensing records table
CREATE TABLE dispensing_records (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  location_id TEXT NOT NULL,
  quantity NUMERIC NOT NULL,
  purpose TEXT NOT NULL,
  dispensed_date TIMESTAMPTZ NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by TEXT,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Audits table
CREATE TABLE audits (
  id TEXT PRIMARY KEY,
  location_id TEXT NOT NULL,
  audit_date TIMESTAMPTZ NOT NULL,
  status TEXT CHECK (status IN ('in_progress', 'completed')),
  total_variance NUMERIC DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by TEXT,
  completed_at TIMESTAMPTZ
);

-- Audit items table
CREATE TABLE audit_items (
  id SERIAL PRIMARY KEY,
  audit_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  system_count NUMERIC NOT NULL,
  physical_count NUMERIC NOT NULL,
  variance NUMERIC NOT NULL,
  notes TEXT,
  FOREIGN KEY (audit_id) REFERENCES audits(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Users table
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT CHECK (role IN ('admin', 'manager', 'staff', 'viewer')),
  permissions JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_login TIMESTAMPTZ
);

-- Zoho product mapping table
CREATE TABLE zoho_product_mapping (
  id SERIAL PRIMARY KEY,
  zoho_item_id TEXT NOT NULL UNIQUE,
  zoho_item_name TEXT,
  inventory_product_id TEXT NOT NULL,
  location_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (inventory_product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Zoho sync log table
CREATE TABLE zoho_sync_log (
  id SERIAL PRIMARY KEY,
  zoho_invoice_id TEXT NOT NULL,
  invoice_number TEXT NOT NULL,
  customer_name TEXT,
  total_amount NUMERIC,
  event_type TEXT,
  items_count INTEGER DEFAULT 0,
  items_synced INTEGER DEFAULT 0,
  items_details JSONB,
  errors JSONB,
  synced_at TIMESTAMPTZ DEFAULT NOW()
);

-- Low stock alerts table
CREATE TABLE low_stock_alerts (
  id SERIAL PRIMARY KEY,
  product_id TEXT NOT NULL,
  location_id TEXT NOT NULL,
  current_quantity NUMERIC NOT NULL,
  reorder_level NUMERIC NOT NULL,
  alert_type TEXT CHECK (alert_type IN ('low_stock', 'out_of_stock')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_purchases_product_id ON purchases(product_id);
CREATE INDEX IF NOT EXISTS idx_purchases_location_id ON purchases(location_id);
CREATE INDEX IF NOT EXISTS idx_purchases_date ON purchases(purchase_date);

CREATE INDEX IF NOT EXISTS idx_sales_product_id ON sales(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_location_id ON sales(location_id);
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_sales_zoho_invoice ON sales(zoho_invoice_id);

CREATE INDEX IF NOT EXISTS idx_transfers_product_id ON transfers(product_id);
CREATE INDEX IF NOT EXISTS idx_transfers_from_location ON transfers(from_location_id);
CREATE INDEX IF NOT EXISTS idx_transfers_to_location ON transfers(to_location_id);
CREATE INDEX IF NOT EXISTS idx_transfers_date ON transfers(transfer_date);

CREATE INDEX IF NOT EXISTS idx_dispensing_product_id ON dispensing_records(product_id);
CREATE INDEX IF NOT EXISTS idx_dispensing_location_id ON dispensing_records(location_id);
CREATE INDEX IF NOT EXISTS idx_dispensing_date ON dispensing_records(dispensed_date);

CREATE INDEX IF NOT EXISTS idx_stock_levels_location_id ON stock_levels(location_id);
CREATE INDEX IF NOT EXISTS idx_stock_levels_product_id ON stock_levels(product_id);

CREATE INDEX IF NOT EXISTS idx_audit_items_audit_id ON audit_items(audit_id);
CREATE INDEX IF NOT EXISTS idx_audit_items_product_id ON audit_items(product_id);

CREATE INDEX IF NOT EXISTS idx_zoho_sync_log_invoice_id ON zoho_sync_log(zoho_invoice_id);
CREATE INDEX IF NOT EXISTS idx_zoho_sync_log_date ON zoho_sync_log(synced_at);

CREATE INDEX IF NOT EXISTS idx_low_stock_alerts_product ON low_stock_alerts(product_id);
CREATE INDEX IF NOT EXISTS idx_low_stock_alerts_status ON low_stock_alerts(status);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) - Optional but recommended
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispensing_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE zoho_product_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE zoho_sync_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE low_stock_alerts ENABLE ROW LEVEL SECURITY;

-- Create policies (allowing service role full access for now)
-- You can customize these policies based on your security requirements

CREATE POLICY "Allow service role full access to products" ON products
  FOR ALL USING (true);

CREATE POLICY "Allow service role full access to stock_levels" ON stock_levels
  FOR ALL USING (true);

CREATE POLICY "Allow service role full access to purchases" ON purchases
  FOR ALL USING (true);

CREATE POLICY "Allow service role full access to sales" ON sales
  FOR ALL USING (true);

CREATE POLICY "Allow service role full access to transfers" ON transfers
  FOR ALL USING (true);

CREATE POLICY "Allow service role full access to dispensing_records" ON dispensing_records
  FOR ALL USING (true);

CREATE POLICY "Allow service role full access to audits" ON audits
  FOR ALL USING (true);

CREATE POLICY "Allow service role full access to audit_items" ON audit_items
  FOR ALL USING (true);

CREATE POLICY "Allow service role full access to users" ON users
  FOR ALL USING (true);

CREATE POLICY "Allow service role full access to zoho_product_mapping" ON zoho_product_mapping
  FOR ALL USING (true);

CREATE POLICY "Allow service role full access to zoho_sync_log" ON zoho_sync_log
  FOR ALL USING (true);

CREATE POLICY "Allow service role full access to low_stock_alerts" ON low_stock_alerts
  FOR ALL USING (true);

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- Stock summary view
CREATE OR REPLACE VIEW stock_summary AS
SELECT 
  p.id as product_id,
  p.name as product_name,
  p.sku,
  p.category,
  p.unit,
  sl.location_id,
  sl.quantity_on_hand,
  sl.reorder_level,
  CASE 
    WHEN sl.quantity_on_hand <= 0 THEN 'out_of_stock'
    WHEN sl.quantity_on_hand <= sl.reorder_level THEN 'low_stock'
    ELSE 'in_stock'
  END as stock_status
FROM products p
LEFT JOIN stock_levels sl ON p.id = sl.product_id
WHERE p.status = 'active';

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE '✅ Database schema created successfully!';
  RAISE NOTICE '';
  RAISE NOTICE 'Tables created:';
  RAISE NOTICE '  - products';
  RAISE NOTICE '  - stock_levels';
  RAISE NOTICE '  - purchases';
  RAISE NOTICE '  - sales';
  RAISE NOTICE '  - transfers';
  RAISE NOTICE '  - dispensing_records';
  RAISE NOTICE '  - audits';
  RAISE NOTICE '  - audit_items';
  RAISE NOTICE '  - users';
  RAISE NOTICE '  - zoho_product_mapping';
  RAISE NOTICE '  - zoho_sync_log';
  RAISE NOTICE '  - low_stock_alerts';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '  1. Go to the Database Migration tab in your app';
  RAISE NOTICE '  2. Click "Scan Data" to check localStorage';
  RAISE NOTICE '  3. Click "Migrate to Database" to transfer your data';
  RAISE NOTICE '';
  RAISE NOTICE 'Happy inventory management! 🎉';
END $$;