-- Perfume Inventory Management System - Initial Database Setup
-- Migration: 001_initial_setup
-- Date: January 2026
-- Description: Creates core tables for multi-location inventory management

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- LOCATIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default locations
INSERT INTO locations (name, code, description) VALUES
('Warehouse', 'WH', 'Main storage facility for bulk inventory'),
('Store', 'ST', 'Retail location for customer sales'),
('Lab', 'LB', 'Production laboratory for dispensing'),
('Lekki', 'LK', 'Lekki outlet location')
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- CATEGORIES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  unit TEXT NOT NULL CHECK (unit IN ('KG', 'PIECES')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default categories
INSERT INTO categories (name, code, unit) VALUES
('Niche Perfumes', 'NICHE', 'KG'),
('Designer Perfumes', 'DESIGNER', 'KG'),
('Diffusers & Candles', 'DIFFUSER', 'KG'),
('Bottles & Packaging', 'BOTTLE', 'PIECES'),
('Accessories', 'ACCESS', 'PIECES'),
('Raw Materials', 'RAW', 'KG'),
('Air Fresheners', 'AIRFRESH', 'PIECES'),
('Single Notes', 'SINGLENOTE', 'KG')
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- PRODUCTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE RESTRICT,
  gender TEXT,
  unit TEXT NOT NULL CHECK (unit IN ('KG', 'PIECES')),
  wac DECIMAL(12,2) DEFAULT 0,
  status TEXT DEFAULT 'In Stock',
  reorder_level DECIMAL(12,3) DEFAULT 0,
  notes TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster product searches
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);

-- ============================================================================
-- INVENTORY TABLE (Stock by Location)
-- ============================================================================
CREATE TABLE IF NOT EXISTS inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  location_id UUID REFERENCES locations(id) ON DELETE RESTRICT,
  quantity DECIMAL(12,3) DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_id, location_id)
);

-- Create indexes for faster inventory queries
CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_location ON inventory(location_id);
CREATE INDEX IF NOT EXISTS idx_inventory_quantity ON inventory(quantity);

-- ============================================================================
-- PURCHASES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS purchases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
  location_id UUID REFERENCES locations(id) ON DELETE RESTRICT,
  quantity DECIMAL(12,3) NOT NULL CHECK (quantity > 0),
  unit_cost DECIMAL(12,2) NOT NULL CHECK (unit_cost >= 0),
  total_cost DECIMAL(12,2) NOT NULL CHECK (total_cost >= 0),
  supplier TEXT,
  purchase_date DATE NOT NULL DEFAULT CURRENT_DATE,
  reference_number TEXT,
  notes TEXT,
  created_by TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for purchase queries
CREATE INDEX IF NOT EXISTS idx_purchases_product ON purchases(product_id);
CREATE INDEX IF NOT EXISTS idx_purchases_location ON purchases(location_id);
CREATE INDEX IF NOT EXISTS idx_purchases_date ON purchases(purchase_date DESC);
CREATE INDEX IF NOT EXISTS idx_purchases_created_at ON purchases(created_at DESC);

-- ============================================================================
-- TRANSFERS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS transfers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
  from_location_id UUID REFERENCES locations(id) ON DELETE RESTRICT,
  to_location_id UUID REFERENCES locations(id) ON DELETE RESTRICT,
  quantity DECIMAL(12,3) NOT NULL CHECK (quantity > 0),
  status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Transit', 'Completed', 'Rejected', 'Cancelled')),
  requested_by TEXT NOT NULL,
  approved_by TEXT,
  request_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_date TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  CHECK (from_location_id != to_location_id)
);

-- Create indexes for transfer queries
CREATE INDEX IF NOT EXISTS idx_transfers_product ON transfers(product_id);
CREATE INDEX IF NOT EXISTS idx_transfers_from_location ON transfers(from_location_id);
CREATE INDEX IF NOT EXISTS idx_transfers_to_location ON transfers(to_location_id);
CREATE INDEX IF NOT EXISTS idx_transfers_status ON transfers(status);
CREATE INDEX IF NOT EXISTS idx_transfers_request_date ON transfers(request_date DESC);

-- ============================================================================
-- SALES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS sales (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
  location_id UUID REFERENCES locations(id) ON DELETE RESTRICT,
  quantity DECIMAL(12,3) NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(12,2) NOT NULL CHECK (unit_price >= 0),
  total_price DECIMAL(12,2) NOT NULL CHECK (total_price >= 0),
  customer_name TEXT,
  sale_date DATE NOT NULL DEFAULT CURRENT_DATE,
  invoice_number TEXT,
  zoho_invoice_id TEXT,
  notes TEXT,
  created_by TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for sales queries
CREATE INDEX IF NOT EXISTS idx_sales_product ON sales(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_location ON sales(location_id);
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(sale_date DESC);
CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sales_invoice ON sales(invoice_number);

-- ============================================================================
-- DISPENSING TABLE (Bulk to Container Production)
-- ============================================================================
CREATE TABLE IF NOT EXISTS dispensing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bulk_product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
  container_product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
  bulk_quantity_used DECIMAL(12,3) NOT NULL CHECK (bulk_quantity_used > 0),
  containers_produced INTEGER NOT NULL CHECK (containers_produced > 0),
  production_date DATE NOT NULL DEFAULT CURRENT_DATE,
  location_id UUID REFERENCES locations(id) ON DELETE RESTRICT,
  batch_number TEXT,
  notes TEXT,
  created_by TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CHECK (bulk_product_id != container_product_id)
);

-- Create indexes for dispensing queries
CREATE INDEX IF NOT EXISTS idx_dispensing_bulk_product ON dispensing(bulk_product_id);
CREATE INDEX IF NOT EXISTS idx_dispensing_container_product ON dispensing(container_product_id);
CREATE INDEX IF NOT EXISTS idx_dispensing_location ON dispensing(location_id);
CREATE INDEX IF NOT EXISTS idx_dispensing_date ON dispensing(production_date DESC);

-- ============================================================================
-- AUDITS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS audits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
  location_id UUID REFERENCES locations(id) ON DELETE RESTRICT,
  system_quantity DECIMAL(12,3) NOT NULL,
  actual_quantity DECIMAL(12,3) NOT NULL,
  variance DECIMAL(12,3) NOT NULL,
  variance_type TEXT CHECK (variance_type IN ('Missing', 'Surplus', 'Accurate')),
  audit_date DATE NOT NULL DEFAULT CURRENT_DATE,
  audited_by TEXT NOT NULL,
  remarks TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for audit queries
CREATE INDEX IF NOT EXISTS idx_audits_product ON audits(product_id);
CREATE INDEX IF NOT EXISTS idx_audits_location ON audits(location_id);
CREATE INDEX IF NOT EXISTS idx_audits_date ON audits(audit_date DESC);
CREATE INDEX IF NOT EXISTS idx_audits_variance_type ON audits(variance_type);

-- ============================================================================
-- ADJUSTMENTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS adjustments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
  location_id UUID REFERENCES locations(id) ON DELETE RESTRICT,
  quantity_before DECIMAL(12,3) NOT NULL,
  quantity_after DECIMAL(12,3) NOT NULL,
  adjustment_quantity DECIMAL(12,3) NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('Damaged', 'Expired', 'Found', 'Audit Correction', 'Other')),
  notes TEXT,
  created_by TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for adjustment queries
CREATE INDEX IF NOT EXISTS idx_adjustments_product ON adjustments(product_id);
CREATE INDEX IF NOT EXISTS idx_adjustments_location ON adjustments(location_id);
CREATE INDEX IF NOT EXISTS idx_adjustments_created_at ON adjustments(created_at DESC);

-- ============================================================================
-- ACTIVITY LOG TABLE (Audit Trail)
-- ============================================================================
CREATE TABLE IF NOT EXISTS activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  description TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for activity log queries
CREATE INDEX IF NOT EXISTS idx_activity_log_user ON activity_log(user_email);
CREATE INDEX IF NOT EXISTS idx_activity_log_entity ON activity_log(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON activity_log(created_at DESC);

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
CREATE TRIGGER update_locations_updated_at BEFORE UPDATE ON locations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate WAC (Weighted Average Cost)
CREATE OR REPLACE FUNCTION calculate_wac(p_product_id UUID, p_new_quantity DECIMAL, p_new_cost DECIMAL)
RETURNS DECIMAL AS $$
DECLARE
    v_current_quantity DECIMAL;
    v_current_wac DECIMAL;
    v_total_quantity DECIMAL;
    v_new_wac DECIMAL;
BEGIN
    -- Get current total quantity and WAC
    SELECT 
        COALESCE(SUM(quantity), 0),
        COALESCE(MAX(wac), 0)
    INTO v_current_quantity, v_current_wac
    FROM inventory i
    JOIN products p ON i.product_id = p.id
    WHERE i.product_id = p_product_id;
    
    -- Calculate new WAC
    v_total_quantity := v_current_quantity + p_new_quantity;
    
    IF v_total_quantity > 0 THEN
        v_new_wac := ((v_current_quantity * v_current_wac) + (p_new_quantity * p_new_cost)) / v_total_quantity;
    ELSE
        v_new_wac := p_new_cost;
    END IF;
    
    RETURN v_new_wac;
END;
$$ LANGUAGE plpgsql;

-- Function to update product status based on stock
CREATE OR REPLACE FUNCTION update_product_status()
RETURNS TRIGGER AS $$
DECLARE
    v_total_quantity DECIMAL;
    v_reorder_level DECIMAL;
    v_new_status TEXT;
BEGIN
    -- Get total quantity across all locations
    SELECT COALESCE(SUM(quantity), 0) INTO v_total_quantity
    FROM inventory
    WHERE product_id = NEW.product_id;
    
    -- Get reorder level
    SELECT reorder_level INTO v_reorder_level
    FROM products
    WHERE id = NEW.product_id;
    
    -- Determine status
    IF v_total_quantity = 0 THEN
        v_new_status := 'Out of Stock';
    ELSIF v_total_quantity <= v_reorder_level THEN
        v_new_status := 'Low in Stock';
    ELSIF v_total_quantity <= (v_reorder_level * 3) THEN
        v_new_status := 'In Stock';
    ELSE
        v_new_status := 'High in Stock';
    END IF;
    
    -- Update product status
    UPDATE products
    SET status = v_new_status
    WHERE id = NEW.product_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update product status when inventory changes
CREATE TRIGGER trigger_update_product_status
AFTER INSERT OR UPDATE ON inventory
FOR EACH ROW EXECUTE FUNCTION update_product_status();

-- ============================================================================
-- VIEWS FOR REPORTING
-- ============================================================================

-- View: Product Stock Summary
CREATE OR REPLACE VIEW v_product_stock_summary AS
SELECT 
    p.id as product_id,
    p.name as product_name,
    c.name as category_name,
    p.gender,
    p.unit,
    p.wac,
    p.status,
    p.reorder_level,
    COALESCE(SUM(i.quantity), 0) as total_quantity,
    COALESCE(SUM(i.quantity) * p.wac, 0) as total_value,
    MAX(CASE WHEN l.code = 'WH' THEN i.quantity ELSE 0 END) as warehouse_qty,
    MAX(CASE WHEN l.code = 'ST' THEN i.quantity ELSE 0 END) as store_qty,
    MAX(CASE WHEN l.code = 'LB' THEN i.quantity ELSE 0 END) as lab_qty,
    MAX(CASE WHEN l.code = 'LK' THEN i.quantity ELSE 0 END) as lekki_qty
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
LEFT JOIN inventory i ON p.id = i.product_id
LEFT JOIN locations l ON i.location_id = l.id
WHERE p.is_active = true
GROUP BY p.id, p.name, c.name, p.gender, p.unit, p.wac, p.status, p.reorder_level;

-- View: Location Stock Summary
CREATE OR REPLACE VIEW v_location_stock_summary AS
SELECT 
    l.id as location_id,
    l.name as location_name,
    l.code as location_code,
    COUNT(DISTINCT i.product_id) as product_count,
    COALESCE(SUM(i.quantity * p.wac), 0) as total_value
FROM locations l
LEFT JOIN inventory i ON l.id = i.location_id
LEFT JOIN products p ON i.product_id = p.id
WHERE l.is_active = true
GROUP BY l.id, l.name, l.code;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) - Basic Setup
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispensing ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- Create policies (allow all for authenticated users - refine later based on roles)
CREATE POLICY "Allow all for authenticated users" ON locations FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON categories FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON products FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON inventory FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON purchases FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON transfers FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON sales FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON dispensing FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON audits FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON adjustments FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON activity_log FOR ALL TO authenticated USING (true);

-- ============================================================================
-- SEED DATA - Sample Products (Optional)
-- ============================================================================

-- Note: You can uncomment this section to add sample products for testing
/*
DO $$
DECLARE
    v_niche_cat_id UUID;
    v_designer_cat_id UUID;
    v_bottle_cat_id UUID;
    v_warehouse_id UUID;
    v_store_id UUID;
BEGIN
    -- Get category IDs
    SELECT id INTO v_niche_cat_id FROM categories WHERE code = 'NICHE';
    SELECT id INTO v_designer_cat_id FROM categories WHERE code = 'DESIGNER';
    SELECT id INTO v_bottle_cat_id FROM categories WHERE code = 'BOTTLE';
    
    -- Get location IDs
    SELECT id INTO v_warehouse_id FROM locations WHERE code = 'WH';
    SELECT id INTO v_store_id FROM locations WHERE code = 'ST';
    
    -- Add sample products (you can customize this later with your real products)
    -- This is just to test the system
END $$;
*/

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

DO $$
BEGIN
    RAISE NOTICE '✅ Database setup completed successfully!';
    RAISE NOTICE '📦 Tables created: 11';
    RAISE NOTICE '🏢 Default locations: 4 (Warehouse, Store, Lab, Lekki)';
    RAISE NOTICE '📁 Default categories: 8';
    RAISE NOTICE '🔒 Row Level Security: Enabled';
    RAISE NOTICE '📊 Views created: 2';
    RAISE NOTICE '⚡ Triggers: 4';
    RAISE NOTICE '';
    RAISE NOTICE '🚀 Ready for data import!';
END $$;
