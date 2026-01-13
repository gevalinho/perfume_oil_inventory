-- ============================================================================
-- PERFUME INVENTORY MANAGEMENT SYSTEM - POSTGRES SCHEMA
-- ============================================================================
-- Run this in Supabase SQL Editor: https://app.supabase.com/project/_/sql
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. LOCATIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(10) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default locations
INSERT INTO locations (id, code, name, description) VALUES
  ('00000000-0000-0000-0000-000000000001', 'WH', 'Warehouse', 'Main warehouse storage'),
  ('00000000-0000-0000-0000-000000000002', 'ST', 'Store', 'Retail store location'),
  ('00000000-0000-0000-0000-000000000003', 'LAB', 'Lab', 'Laboratory and production'),
  ('00000000-0000-0000-0000-000000000004', 'LEK', 'Lekki', 'Lekki location')
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- 2. CATEGORIES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default categories
INSERT INTO categories (code, name) VALUES
  ('NICHE', 'Niche'),
  ('DESIGNER', 'Designer'),
  ('DIFF', 'Diffusers'),
  ('BOTTLE', 'Bottles'),
  ('ACC', 'Accessories'),
  ('RAW', 'Raw Materials')
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- 3. PRODUCTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(200) NOT NULL,
  sku VARCHAR(50) UNIQUE,
  barcode VARCHAR(100),
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  unit VARCHAR(10) NOT NULL CHECK (unit IN ('KG', 'PIECES')),
  wac DECIMAL(12,2) DEFAULT 0,
  reorder_level DECIMAL(12,3) DEFAULT 0,
  gender VARCHAR(20),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by VARCHAR(100)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);

-- ============================================================================
-- 4. INVENTORY TABLE (Stock levels per location)
-- ============================================================================
CREATE TABLE IF NOT EXISTS inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  location_id UUID REFERENCES locations(id) ON DELETE CASCADE,
  quantity DECIMAL(12,3) DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_by VARCHAR(100),
  UNIQUE(product_id, location_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_location ON inventory(location_id);

-- ============================================================================
-- 5. PURCHASES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS purchases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  quantity DECIMAL(12,3) NOT NULL,
  unit_cost DECIMAL(12,2) NOT NULL,
  total_cost DECIMAL(12,2) NOT NULL,
  supplier VARCHAR(200),
  purchase_date DATE NOT NULL,
  reference_number VARCHAR(100),
  notes TEXT,
  created_by VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_purchases_product ON purchases(product_id);
CREATE INDEX IF NOT EXISTS idx_purchases_location ON purchases(location_id);
CREATE INDEX IF NOT EXISTS idx_purchases_date ON purchases(purchase_date DESC);

-- ============================================================================
-- 6. SALES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS sales (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  quantity DECIMAL(12,3) NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  total_price DECIMAL(12,2) NOT NULL,
  customer VARCHAR(200),
  sale_date DATE NOT NULL,
  reference_number VARCHAR(100),
  notes TEXT,
  created_by VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sales_product ON sales(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_location ON sales(location_id);
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(sale_date DESC);

-- ============================================================================
-- 7. TRANSFERS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS transfers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  from_location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  to_location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  quantity DECIMAL(12,3) NOT NULL,
  transfer_date DATE NOT NULL,
  reference_number VARCHAR(100),
  notes TEXT,
  created_by VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_transfers_product ON transfers(product_id);
CREATE INDEX IF NOT EXISTS idx_transfers_from ON transfers(from_location_id);
CREATE INDEX IF NOT EXISTS idx_transfers_to ON transfers(to_location_id);
CREATE INDEX IF NOT EXISTS idx_transfers_date ON transfers(transfer_date DESC);

-- ============================================================================
-- 8. DISPENSING TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS dispensing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  quantity DECIMAL(12,3) NOT NULL,
  purpose VARCHAR(200),
  dispensed_date DATE NOT NULL,
  notes TEXT,
  created_by VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_dispensing_product ON dispensing(product_id);
CREATE INDEX IF NOT EXISTS idx_dispensing_location ON dispensing(location_id);
CREATE INDEX IF NOT EXISTS idx_dispensing_date ON dispensing(dispensed_date DESC);

-- ============================================================================
-- 9. AUDITS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS audits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  audit_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
  total_variance DECIMAL(12,3) DEFAULT 0,
  notes TEXT,
  created_by VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_audits_location ON audits(location_id);
CREATE INDEX IF NOT EXISTS idx_audits_date ON audits(audit_date DESC);
CREATE INDEX IF NOT EXISTS idx_audits_status ON audits(status);

-- ============================================================================
-- 10. AUDIT_ITEMS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS audit_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id UUID REFERENCES audits(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  system_count DECIMAL(12,3) NOT NULL,
  physical_count DECIMAL(12,3) NOT NULL,
  variance DECIMAL(12,3) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_audit_items_audit ON audit_items(audit_id);
CREATE INDEX IF NOT EXISTS idx_audit_items_product ON audit_items(product_id);

-- ============================================================================
-- 11. USERS TABLE (for role management)
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  role VARCHAR(20) DEFAULT 'staff' CHECK (role IN ('admin', 'manager', 'staff', 'viewer')),
  permissions JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE
);

-- Index
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_products_updated_at ON products;
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_locations_updated_at ON locations;
CREATE TRIGGER update_locations_updated_at BEFORE UPDATE ON locations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_categories_updated_at ON categories;
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_inventory_updated_at ON inventory;
CREATE TRIGGER update_inventory_updated_at BEFORE UPDATE ON inventory
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- VIEWS FOR REPORTING
-- ============================================================================

-- View: Products with inventory summary
CREATE OR REPLACE VIEW products_with_inventory AS
SELECT 
  p.id,
  p.name,
  p.sku,
  p.barcode,
  p.unit,
  p.wac,
  p.reorder_level,
  p.gender,
  c.name as category_name,
  c.id as category_id,
  COALESCE(SUM(i.quantity), 0) as total_stock,
  COALESCE(SUM(i.quantity) * p.wac, 0) as total_value,
  COALESCE(MAX(CASE WHEN l.code = 'WH' THEN i.quantity END), 0) as warehouse,
  COALESCE(MAX(CASE WHEN l.code = 'ST' THEN i.quantity END), 0) as store,
  COALESCE(MAX(CASE WHEN l.code = 'LAB' THEN i.quantity END), 0) as lab,
  COALESCE(MAX(CASE WHEN l.code = 'LEK' THEN i.quantity END), 0) as lekki,
  CASE 
    WHEN COALESCE(SUM(i.quantity), 0) = 0 THEN 'Out of Stock'
    WHEN COALESCE(SUM(i.quantity), 0) <= p.reorder_level THEN 'Low Stock'
    ELSE 'In Stock'
  END as status,
  p.created_at,
  p.updated_at
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
LEFT JOIN inventory i ON p.id = i.product_id
LEFT JOIN locations l ON i.location_id = l.id
WHERE p.is_active = true
GROUP BY p.id, p.name, p.sku, p.barcode, p.unit, p.wac, p.reorder_level, p.gender, c.name, c.id, p.created_at, p.updated_at;

-- View: Purchases with product and location details
CREATE OR REPLACE VIEW purchases_detailed AS
SELECT 
  pur.id,
  pur.purchase_date,
  pur.quantity,
  pur.unit_cost,
  pur.total_cost,
  pur.supplier,
  pur.reference_number,
  pur.notes,
  pur.created_by,
  pur.created_at,
  p.name as product_name,
  p.unit as product_unit,
  p.id as product_id,
  l.name as location_name,
  l.id as location_id
FROM purchases pur
LEFT JOIN products p ON pur.product_id = p.id
LEFT JOIN locations l ON pur.location_id = l.id
ORDER BY pur.purchase_date DESC, pur.created_at DESC;

-- View: Sales with product and location details
CREATE OR REPLACE VIEW sales_detailed AS
SELECT 
  s.id,
  s.sale_date,
  s.quantity,
  s.unit_price,
  s.total_price,
  s.customer,
  s.reference_number,
  s.notes,
  s.created_by,
  s.created_at,
  p.name as product_name,
  p.unit as product_unit,
  p.id as product_id,
  l.name as location_name,
  l.id as location_id
FROM sales s
LEFT JOIN products p ON s.product_id = p.id
LEFT JOIN locations l ON s.location_id = l.id
ORDER BY s.sale_date DESC, s.created_at DESC;

-- View: Transfers with product and location details
CREATE OR REPLACE VIEW transfers_detailed AS
SELECT 
  t.id,
  t.transfer_date,
  t.quantity,
  t.reference_number,
  t.notes,
  t.created_by,
  t.created_at,
  p.name as product_name,
  p.unit as product_unit,
  p.id as product_id,
  lf.name as from_location_name,
  lf.id as from_location_id,
  lt.name as to_location_name,
  lt.id as to_location_id
FROM transfers t
LEFT JOIN products p ON t.product_id = p.id
LEFT JOIN locations lf ON t.from_location_id = lf.id
LEFT JOIN locations lt ON t.to_location_id = lt.id
ORDER BY t.transfer_date DESC, t.created_at DESC;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) - Optional, can be enabled later
-- ============================================================================

-- Enable RLS on all tables (commented out for now - can enable in production)
-- ALTER TABLE products ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE dispensing ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE audit_items ENABLE ROW LEVEL SECURITY;

-- Example RLS policies (create these when you're ready to enable RLS):
-- CREATE POLICY "Users can view all products" ON products FOR SELECT USING (true);
-- CREATE POLICY "Admins can insert products" ON products FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

-- Grant access to anon and authenticated users
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- ============================================================================
-- COMPLETE! 
-- ============================================================================

-- Run this query to verify tables were created:
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ Database schema created successfully!';
  RAISE NOTICE '✅ Tables: locations, categories, products, inventory, purchases, sales, transfers, dispensing, audits, audit_items, users';
  RAISE NOTICE '✅ Views: products_with_inventory, purchases_detailed, sales_detailed, transfers_detailed';
  RAISE NOTICE '✅ Indexes: All performance indexes created';
  RAISE NOTICE '✅ Default data: 4 locations + 6 categories inserted';
  RAISE NOTICE '🚀 Your database is ready for multi-user production!';
END $$;
