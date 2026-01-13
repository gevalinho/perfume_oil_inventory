# ✅ PostgreSQL Database Migration - Complete Guide

## 🎯 What Changed

Your inventory system now uses **proper PostgreSQL tables** instead of the key-value store!

### Database Tables Created:
- ✅ **products** - Product master data with WAC, category, unit, etc.
- ✅ **stock_levels** - Real-time inventory by location (warehouse, store, lab, lekki)
- ✅ **purchases** - Purchase transactions
- ✅ **sales** - Sales transactions (Zoho sync ready)
- ✅ **transfers** - Inter-location transfers
- ✅ **dispensing_records** - Dispensing/usage tracking
- ✅ **audits** & **audit_items** - Physical count audits
- ✅ **users** - User management

---

## 🚀 How to Migrate Your Data

### **Step 1: Create Tables in Supabase**

1. Open your **Supabase Dashboard**
2. Go to **SQL Editor**
3. Copy and paste this SQL:

```sql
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

-- Stock levels table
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

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_purchases_product_id ON purchases(product_id);
CREATE INDEX IF NOT EXISTS idx_purchases_location_id ON purchases(location_id);
CREATE INDEX IF NOT EXISTS idx_sales_product_id ON sales(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_location_id ON sales(location_id);
CREATE INDEX IF NOT EXISTS idx_transfers_product_id ON transfers(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_levels_location_id ON stock_levels(location_id);
CREATE INDEX IF NOT EXISTS idx_audit_items_audit_id ON audit_items(audit_id);
```

4. Click **Run** to create all tables

---

### **Step 2: Migrate Your Data**

1. Go to your app's **Settings** → **Database Migration**
2. Click **"Check localStorage Data"** to see what needs migration
3. Review the data counts
4. Click **"Migrate to Database"**
5. Wait for confirmation ✅

All your products, stock levels, purchases, sales, etc. will be migrated to PostgreSQL!

---

### **Step 3: Re-Import Your Products (Alternative)**

If you prefer, you can just re-import your CSV:

1. Go to **Products** tab
2. Click **Import Products**
3. Upload your CSV file again
4. Products will automatically save to PostgreSQL tables!

---

## 📊 Database Structure

### **Products Table**
Stores product master data:
```
- id (Primary Key)
- name
- category / category_name
- gender (M/F/Unisex)
- unit (KG or PIECES)
- wac (Weighted Average Cost)
- reorder_level
- status (active/inactive)
```

### **Stock Levels Table**
Stores quantity by location:
```
- product_id (FK to products)
- location_id (warehouse, store, lab, lekki)
- quantity_on_hand
- reorder_level
- updated_at
```

This is a **denormalized table** for fast lookups. Gets updated automatically when you:
- Record a purchase
- Make a sale
- Transfer stock
- Dispense materials

### **Transactions Tables**
All inventory movements are tracked in:
- **purchases** - Incoming stock
- **sales** - Outgoing stock (syncs with Zoho)
- **transfers** - Inter-location movements
- **dispensing_records** - Material usage

---

## 🔍 How to Verify Migration

### **Check Products Table:**
```sql
SELECT * FROM products LIMIT 10;
```

### **Check Stock Levels:**
```sql
SELECT 
  p.name,
  s.location_id,
  s.quantity_on_hand,
  p.wac,
  s.quantity_on_hand * p.wac as value
FROM stock_levels s
JOIN products p ON s.product_id = p.id
WHERE s.quantity_on_hand > 0;
```

### **Check Total Inventory Value:**
```sql
SELECT 
  SUM(s.quantity_on_hand * p.wac) as total_inventory_value
FROM stock_levels s
JOIN products p ON s.product_id = p.id;
```

### **Check Stock by Location:**
```sql
SELECT 
  location_id,
  COUNT(*) as product_count,
  SUM(quantity_on_hand) as total_quantity,
  SUM(quantity_on_hand * p.wac) as total_value
FROM stock_levels s
JOIN products p ON s.product_id = p.id
GROUP BY location_id;
```

---

## ✅ What's Working Now

1. ✅ **PostgreSQL Tables** - Proper relational database
2. ✅ **Products with WAC** - Weighted average cost tracking
3. ✅ **Multi-Location Stock** - Warehouse, Store, Lab, Lekki
4. ✅ **Automatic Migration** - localStorage → PostgreSQL
5. ✅ **Transaction History** - All purchases, sales, transfers tracked
6. ✅ **Zoho Integration** - Sales table has zoho_invoice_id field
7. ✅ **Foreign Keys** - Data integrity enforced
8. ✅ **Indexes** - Fast queries on product_id, location_id

---

## 🎊 Next Steps

### **After Migration:**
1. Verify your products appear in Supabase dashboard
2. Check stock levels by location
3. Test creating a purchase/sale
4. Verify stock updates correctly

### **Going Forward:**
- All new data goes directly to PostgreSQL ✅
- No more localStorage dependency
- Multi-user sync ready
- Real-time updates across all users
- Production-ready architecture

---

## 📝 Important Notes

### **Location IDs:**
- `warehouse` - Main warehouse
- `store` - Retail store
- `lab` - Laboratory
- `lekki` - Lekki location

### **Unit Types:**
- `KG` - For oils, liquids, bulk materials
- `PIECES` - For bottles, accessories, discrete items

### **Product Status:**
- `active` - Normal products
- `inactive` - Archived/discontinued

---

## 🐛 Troubleshooting

### **Products not showing?**
1. Check if tables exist in Supabase
2. Run the SQL creation script again
3. Re-run migration from Settings

### **Stock levels at zero?**
The migration migrates stock from your localStorage `locations` object. If it's still zero:
1. Check your localStorage has `locations: { warehouse: X, store: Y, ... }`
2. Re-import your CSV which has location columns

### **Permission errors?**
Make sure you're using the SUPABASE_SERVICE_ROLE_KEY for backend operations, not the anon key.

---

## 🎯 Summary

**Before:** Products in kv_store with inventory in separate keys  
**After:** Products in PostgreSQL with stock_levels in proper table  
**Result:** Production-ready, scalable, multi-user inventory system! 🚀
