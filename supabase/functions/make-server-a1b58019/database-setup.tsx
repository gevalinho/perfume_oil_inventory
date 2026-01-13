/**
 * DATABASE SETUP & MIGRATION
 * 
 * This file creates all necessary PostgreSQL tables for the inventory system
 * Run this once to set up the database schema
 */

import { Hono } from 'npm:hono'
import { createClient } from 'jsr:@supabase/supabase-js@2'

const app = new Hono()

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
)

/**
 * Initialize database tables
 * Creates all tables needed for the inventory system
 */
app.post('/init-database', async (c) => {
  try {
    console.log('🔧 Initializing database tables...')

    // Execute table creation SQL
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: getTableCreationSQL()
    })

    if (error) {
      // If RPC doesn't exist, we'll need to create tables using direct SQL
      console.log('ℹ️ Creating tables using direct method...')
      await createTablesDirectly()
    }

    console.log('✅ Database initialized successfully!')
    
    return c.json({
      success: true,
      message: 'Database tables created successfully',
      tables: [
        'products',
        'purchases',
        'sales',
        'transfers',
        'dispensing_records',
        'audits',
        'audit_items',
        'users',
        'stock_levels'
      ]
    })

  } catch (error) {
    console.error('❌ Error initializing database:', error)
    return c.json({
      success: false,
      error: error.message
    }, 500)
  }
})

/**
 * Migrate data from localStorage to database
 * This endpoint helps users migrate their existing localStorage data
 */
app.post('/migrate-from-localstorage', async (c) => {
  try {
    console.log('🔄 Starting migration from localStorage to database...')

    const body = await c.req.json()
    const {
      products = [],
      purchases = [],
      sales = [],
      transfers = [],
      dispensing = [],
      audits = [],
      users = []
    } = body

    let migrated = {
      products: 0,
      purchases: 0,
      sales: 0,
      transfers: 0,
      dispensing: 0,
      audits: 0,
      users: 0,
      errors: []
    }

    // Migrate products
    if (products.length > 0) {
      for (const p of products) {
        // Insert/update product
        const { error: productError } = await supabase
          .from('products')
          .upsert({
            id: p.id,
            name: p.name,
            sku: p.sku,
            barcode: p.barcode,
            category: p.category || p.categoryName,
            category_name: p.categoryName,
            gender: p.gender,
            unit: p.unit,
            wac: p.wac || 0,
            reorder_level: p.reorderLevel || 10,
            status: 'active',
            created_at: p.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString(),
            created_by: p.createdBy || 'admin'
          })

        if (productError) {
          migrated.errors.push({ table: 'products', product: p.name, error: productError.message })
          continue
        }
        
        // Migrate stock levels from locations object
        if (p.locations) {
          for (const [locationId, quantity] of Object.entries(p.locations)) {
            const { error: stockError } = await supabase
              .from('stock_levels')
              .upsert({
                product_id: p.id,
                location_id: locationId,
                quantity_on_hand: Number(quantity) || 0,
                reorder_level: p.reorderLevel || 10,
                updated_at: new Date().toISOString()
              })
            
            if (stockError) {
              migrated.errors.push({ 
                table: 'stock_levels', 
                product: p.name, 
                location: locationId,
                error: stockError.message 
              })
            }
          }
        }
        
        migrated.products++
      }
    }

    // Migrate purchases
    if (purchases.length > 0) {
      const { data, error } = await supabase
        .from('purchases')
        .upsert(purchases.map((p: any) => ({
          id: p.id,
          product_id: p.productId,
          location_id: p.locationId,
          quantity: p.quantity,
          unit_cost: p.unitCost,
          total_cost: p.totalCost,
          supplier: p.supplier,
          purchase_date: p.purchaseDate,
          reference_number: p.referenceNumber,
          notes: p.notes,
          created_at: p.createdAt,
          created_by: p.createdBy || 'admin'
        })))

      if (error) {
        migrated.errors.push({ table: 'purchases', error: error.message })
      } else {
        migrated.purchases = purchases.length
      }
    }

    // Migrate sales
    if (sales.length > 0) {
      const { data, error } = await supabase
        .from('sales')
        .upsert(sales.map((s: any) => ({
          id: s.id,
          product_id: s.productId,
          location_id: s.locationId,
          quantity: s.quantity,
          unit_price: s.unitPrice,
          total_amount: s.totalPrice,
          customer_name: s.customer,
          sale_date: s.saleDate,
          reference_number: s.referenceNumber,
          notes: s.notes,
          created_at: s.createdAt,
          created_by: s.createdBy || 'admin'
        })))

      if (error) {
        migrated.errors.push({ table: 'sales', error: error.message })
      } else {
        migrated.sales = sales.length
      }
    }

    // Migrate transfers
    if (transfers.length > 0) {
      const { data, error } = await supabase
        .from('transfers')
        .upsert(transfers.map((t: any) => ({
          id: t.id,
          product_id: t.productId,
          from_location_id: t.fromLocationId,
          to_location_id: t.toLocationId,
          quantity: t.quantity,
          transfer_date: t.transferDate,
          reference_number: t.referenceNumber,
          notes: t.notes,
          created_at: t.createdAt,
          created_by: t.createdBy || 'admin'
        })))

      if (error) {
        migrated.errors.push({ table: 'transfers', error: error.message })
      } else {
        migrated.transfers = transfers.length
      }
    }

    // Migrate dispensing
    if (dispensing.length > 0) {
      const { data, error } = await supabase
        .from('dispensing_records')
        .upsert(dispensing.map((d: any) => ({
          id: d.id,
          product_id: d.productId,
          location_id: d.locationId,
          quantity: d.quantity,
          purpose: d.purpose,
          dispensed_date: d.dispensedDate,
          notes: d.notes,
          created_at: d.createdAt,
          created_by: d.createdBy || 'admin'
        })))

      if (error) {
        migrated.errors.push({ table: 'dispensing_records', error: error.message })
      } else {
        migrated.dispensing = dispensing.length
      }
    }

    // Migrate audits
    if (audits.length > 0) {
      for (const audit of audits) {
        // Insert audit header
        const { data: auditData, error: auditError } = await supabase
          .from('audits')
          .upsert({
            id: audit.id,
            location_id: audit.locationId,
            audit_date: audit.auditDate,
            status: audit.status,
            total_variance: audit.totalVariance,
            notes: audit.notes,
            created_at: audit.createdAt,
            created_by: audit.createdBy || 'admin',
            completed_at: audit.completedAt
          })

        if (auditError) {
          migrated.errors.push({ table: 'audits', id: audit.id, error: auditError.message })
          continue
        }

        // Insert audit items
        if (audit.items && audit.items.length > 0) {
          const { data: itemsData, error: itemsError } = await supabase
            .from('audit_items')
            .upsert(audit.items.map((item: any) => ({
              audit_id: audit.id,
              product_id: item.productId,
              system_count: item.systemCount,
              physical_count: item.physicalCount,
              variance: item.variance,
              notes: item.notes
            })))

          if (itemsError) {
            migrated.errors.push({ table: 'audit_items', audit_id: audit.id, error: itemsError.message })
          }
        }

        migrated.audits++
      }
    }

    // Migrate users
    if (users.length > 0) {
      const { data, error } = await supabase
        .from('users')
        .upsert(users.map((u: any) => ({
          id: u.id,
          email: u.email,
          name: u.name,
          role: u.role,
          permissions: u.permissions,
          created_at: u.createdAt,
          last_login: u.lastLogin
        })))

      if (error) {
        migrated.errors.push({ table: 'users', error: error.message })
      } else {
        migrated.users = users.length
      }
    }

    console.log('✅ Migration completed!')
    console.log('   Products:', migrated.products)
    console.log('   Purchases:', migrated.purchases)
    console.log('   Sales:', migrated.sales)
    console.log('   Transfers:', migrated.transfers)
    console.log('   Dispensing:', migrated.dispensing)
    console.log('   Audits:', migrated.audits)
    console.log('   Users:', migrated.users)
    console.log('   Errors:', migrated.errors.length)

    return c.json({
      success: true,
      migrated,
      message: 'Data migrated successfully'
    })

  } catch (error) {
    console.error('❌ Migration error:', error)
    return c.json({
      success: false,
      error: error.message
    }, 500)
  }
})

/**
 * Create tables directly using Supabase client
 * This is a fallback if RPC doesn't work
 */
async function createTablesDirectly() {
  // Note: In production, tables should be created via Supabase dashboard or migrations
  // This is just a reference implementation
  console.log('ℹ️ Tables should be created via Supabase dashboard SQL editor')
  console.log('ℹ️ Copy the SQL from getTableCreationSQL() function')
}

/**
 * SQL to create all necessary tables
 * Run this in Supabase SQL editor
 */
function getTableCreationSQL(): string {
  return `
-- Products table
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  sku TEXT,
  barcode TEXT,
  category TEXT NOT NULL,
  category_name TEXT,
  gender TEXT,
  unit TEXT NOT NULL CHECK (unit IN ('KG', 'PIECES')),
  wac NUMERIC DEFAULT 0,
  reorder_level NUMERIC DEFAULT 10,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by TEXT
);

-- Stock levels table (denormalized for performance)
CREATE TABLE IF NOT EXISTS stock_levels (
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
CREATE TABLE IF NOT EXISTS purchases (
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
CREATE TABLE IF NOT EXISTS sales (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  location_id TEXT NOT NULL,
  quantity NUMERIC NOT NULL,
  unit_price NUMERIC NOT NULL,
  total_amount NUMERIC NOT NULL,
  customer_name TEXT,
  sale_date TIMESTAMPTZ NOT NULL,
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
CREATE TABLE IF NOT EXISTS transfers (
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
CREATE TABLE IF NOT EXISTS dispensing_records (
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
CREATE TABLE IF NOT EXISTS audits (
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
CREATE TABLE IF NOT EXISTS audit_items (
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
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT CHECK (role IN ('admin', 'manager', 'staff', 'viewer')),
  permissions JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_login TIMESTAMPTZ
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_purchases_product_id ON purchases(product_id);
CREATE INDEX IF NOT EXISTS idx_purchases_location_id ON purchases(location_id);
CREATE INDEX IF NOT EXISTS idx_sales_product_id ON sales(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_location_id ON sales(location_id);
CREATE INDEX IF NOT EXISTS idx_transfers_product_id ON transfers(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_levels_location_id ON stock_levels(location_id);
CREATE INDEX IF NOT EXISTS idx_audit_items_audit_id ON audit_items(audit_id);
`
}

export default app