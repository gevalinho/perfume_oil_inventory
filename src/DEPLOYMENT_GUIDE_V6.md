# 🚀 Deployment Guide - Version 6.0.0

## 📋 What's New in V6.0

This is a **COMPLETE REBUILD** of your inventory system to match your spreadsheet exactly, but better!

### ✨ New Features

1. **Multi-Location Management**
   - Warehouse, Store, Lab, Lekki
   - Real-time stock visibility across all locations
   - Location-based reports

2. **Advanced Product Management**
   - Multiple categories (Niche, Designer, Diffusers, Bottles, Accessories, Raw Materials)
   - Dual unit support (KG for oils, PIECES for bottles)
   - Weighted Average Cost (WAC) tracking
   - Auto-calculated stock status

3. **Complete Workflow System**
   - Purchases → Record new stock arrivals
   - Transfers → Move stock between locations
   - Sales → Record customer sales
   - Dispensing → Convert bulk oils to containers
   - Audit → Track variances and adjustments

4. **Professional Dashboard**
   - Real-time stats and KPIs
   - Stock alerts (low/out of stock)
   - Recent activity feed
   - Location-wise breakdown

5. **Comprehensive Reporting**
   - Stock reports by location/category
   - Sales reports (daily/monthly)
   - Transfer history
   - Variance analysis
   - Export to Excel

6. **Role-Based Access**
   - Admin, Warehouse Manager, Store Manager, Lab Manager, Sales
   - Location-based permissions
   - Audit trail

---

## 🔄 Migration from Old System

### Current Files:
- `/App.tsx` → Old system (v5.3.0)
- `/App-New.tsx` → New system (v6.0.0)

### To Switch to New System:

**Option 1: Test Side-by-Side**
1. Keep old app running
2. Rename `/App-New.tsx` to `/App-v6.tsx`
3. Create a switch in main App to toggle between versions
4. Test new system thoroughly

**Option 2: Direct Replacement**
1. Backup current `/App.tsx`:
   ```bash
   mv /App.tsx /App-old-v5.tsx
   mv /App-New.tsx /App.tsx
   ```
2. Deploy and test
3. If issues, revert:
   ```bash
   mv /App-old-v5.tsx /App.tsx
   ```

---

## 📊 Data Migration Steps

### Step 1: Export Current Data
From your spreadsheet, prepare data in this format:

**Products:**
```csv
name,category,gender,unit,reorderLevel,wac
Creed Aventus,Niche,Male,KG,5,45000
Sauvage Dior,Designer,Male,KG,10,38000
50ML Square Bottle,Bottles,Unisex,PIECES,100,1400
```

**Opening Stock by Location:**
```csv
productName,warehouse,store,lab,lekki
Creed Aventus,86.75,10.512,0,0
Sauvage Dior,125,106.95,9.205,0
50ML Square Bottle,983,0,0,0
```

### Step 2: Import to New System
1. Go to Settings → Import Data
2. Upload products CSV
3. Upload opening stock CSV
4. System validates and imports
5. Review imported data

### Step 3: Verify Totals
1. Compare total products count
2. Compare total stock values
3. Verify location breakdowns
4. Run test transactions

### Step 4: Parallel Run (1 Week)
1. Use both systems simultaneously
2. Record all transactions in both
3. Compare results daily
4. Fix any discrepancies

### Step 5: Full Cutover
1. Stop using spreadsheet
2. Use new system exclusively
3. Generate first monthly report
4. Archive old system

---

## 🎯 System Architecture

### Frontend (React + Tailwind)
```
/App-New.tsx (or /App.tsx after migration)
/components/inventory/
  ├── Dashboard.tsx
  ├── ProductsView.tsx
  ├── LocationsView.tsx
  ├── PurchasesView.tsx
  ├── TransfersView.tsx
  ├── SalesView.tsx
  ├── DispensingView.tsx
  ├── AuditView.tsx
  ├── ReportsView.tsx
  └── SettingsView.tsx
/types/inventory.ts
```

### Backend (Supabase)
```
Database Tables (to be created):
  ├── locations
  ├── categories
  ├── products
  ├── inventory
  ├── purchases
  ├── transfers
  ├── sales
  ├── dispensing
  ├── audits
  ├── adjustments
  └── users (enhanced)
```

### API Routes
```
GET    /api/locations
POST   /api/locations
GET    /api/products
POST   /api/products
GET    /api/inventory
POST   /api/purchases
POST   /api/transfers
POST   /api/sales
POST   /api/dispensing
POST   /api/audits
GET    /api/reports/stock
GET    /api/reports/sales
```

---

## 🛠️ Database Setup

### Create Tables

Run these SQL commands in Supabase SQL Editor:

```sql
-- Locations Table
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Insert default locations
INSERT INTO locations (name, code, description) VALUES
('Warehouse', 'WH', 'Main storage facility'),
('Store', 'ST', 'Retail location'),
('Lab', 'LB', 'Production laboratory'),
('Lekki', 'LK', 'Lekki outlet');

-- Categories Table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  unit TEXT CHECK (unit IN ('KG', 'PIECES')),
  is_active BOOLEAN DEFAULT true
);

-- Insert default categories
INSERT INTO categories (name, code, unit) VALUES
('Niche Perfumes', 'NICHE', 'KG'),
('Designer Perfumes', 'DESIGNER', 'KG'),
('Diffusers & Candles', 'DIFFUSER', 'KG'),
('Bottles & Packaging', 'BOTTLE', 'PIECES'),
('Accessories', 'ACCESS', 'PIECES'),
('Raw Materials', 'RAW', 'KG');

-- Products Table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category_id UUID REFERENCES categories(id),
  gender TEXT,
  unit TEXT CHECK (unit IN ('KG', 'PIECES')),
  wac DECIMAL(10,2) DEFAULT 0,
  status TEXT DEFAULT 'In Stock',
  reorder_level DECIMAL(10,3) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Inventory Table (Stock by Location)
CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id),
  location_id UUID REFERENCES locations(id),
  quantity DECIMAL(10,3) DEFAULT 0,
  last_updated TIMESTAMP DEFAULT NOW(),
  UNIQUE(product_id, location_id)
);

-- Purchases Table
CREATE TABLE purchases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id),
  location_id UUID REFERENCES locations(id),
  quantity DECIMAL(10,3),
  unit_cost DECIMAL(10,2),
  total_cost DECIMAL(10,2),
  supplier TEXT,
  purchase_date DATE,
  reference_number TEXT,
  notes TEXT,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Transfers Table
CREATE TABLE transfers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id),
  from_location_id UUID REFERENCES locations(id),
  to_location_id UUID REFERENCES locations(id),
  quantity DECIMAL(10,3),
  status TEXT DEFAULT 'Pending',
  requested_by TEXT,
  approved_by TEXT,
  request_date TIMESTAMP DEFAULT NOW(),
  completed_date TIMESTAMP,
  notes TEXT
);

-- Sales Table
CREATE TABLE sales (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id),
  location_id UUID REFERENCES locations(id),
  quantity DECIMAL(10,3),
  unit_price DECIMAL(10,2),
  total_price DECIMAL(10,2),
  customer_name TEXT,
  sale_date DATE,
  invoice_number TEXT,
  zoho_invoice_id TEXT,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Dispensing Table
CREATE TABLE dispensing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bulk_product_id UUID REFERENCES products(id),
  container_product_id UUID REFERENCES products(id),
  bulk_quantity_used DECIMAL(10,3),
  containers_produced INTEGER,
  production_date DATE,
  location_id UUID REFERENCES locations(id),
  batch_number TEXT,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Audits Table
CREATE TABLE audits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id),
  location_id UUID REFERENCES locations(id),
  system_quantity DECIMAL(10,3),
  actual_quantity DECIMAL(10,3),
  variance DECIMAL(10,3),
  variance_type TEXT,
  audit_date DATE,
  audited_by TEXT,
  remarks TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Adjustments Table
CREATE TABLE adjustments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id),
  location_id UUID REFERENCES locations(id),
  quantity_before DECIMAL(10,3),
  quantity_after DECIMAL(10,3),
  adjustment_quantity DECIMAL(10,3),
  reason TEXT,
  notes TEXT,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_inventory_product ON inventory(product_id);
CREATE INDEX idx_inventory_location ON inventory(location_id);
CREATE INDEX idx_purchases_date ON purchases(purchase_date);
CREATE INDEX idx_sales_date ON sales(sale_date);
CREATE INDEX idx_transfers_status ON transfers(status);
```

---

## 🚀 Deployment Checklist

### Pre-Deployment:
- [ ] Backup current system
- [ ] Database tables created
- [ ] Test data imported
- [ ] All features tested locally

### Deployment:
- [ ] Deploy to Sevalla/hosting
- [ ] Verify HTTPS enabled
- [ ] Test database connections
- [ ] Verify authentication works
- [ ] Test all workflows

### Post-Deployment:
- [ ] Train team on new system
- [ ] Run parallel with spreadsheet (1 week)
- [ ] Monitor for issues
- [ ] Collect feedback
- [ ] Full cutover

---

## 📚 User Training

### For Admin:
1. Product management
2. Location setup
3. User management
4. Report generation
5. System configuration

### For Warehouse Manager:
1. Recording purchases
2. Creating transfers
3. Stock adjustments
4. Audit procedures

### For Store Manager:
1. Recording sales
2. Requesting transfers
3. Stock checks
4. Daily reports

### For Lab Manager:
1. Production/dispensing
2. Bulk management
3. Container tracking

---

## 🐛 Troubleshooting

### Issue: Can't login
**Solution:** Check Supabase auth configuration

### Issue: Stock not updating
**Solution:** Check inventory table indexes

### Issue: Transfer not working
**Solution:** Verify from/to locations exist

### Issue: Reports showing wrong data
**Solution:** Verify date filters and timezone

---

## 📞 Support

**Documentation:**
- System Architecture: `/SYSTEM_ARCHITECTURE.md`
- User Guide: `/USER_GUIDE.md` (to be created)
- API Docs: `/API_DOCUMENTATION.md` (to be created)

**Need Help?**
- Check documentation first
- Review error logs in browser console
- Contact developer with:
  - Screenshot of issue
  - Error messages
  - Steps to reproduce

---

## ✅ Success Criteria

Your new system is successful when:

1. ✅ All products imported correctly
2. ✅ Stock levels match across all locations
3. ✅ Team can complete daily tasks without spreadsheet
4. ✅ Reports generate correctly
5. ✅ No data entry errors
6. ✅ 80% time savings vs spreadsheet
7. ✅ Full audit trail maintained

---

## 🎉 You're Ready!

This new system will:
- ✅ Eliminate manual spreadsheet updates
- ✅ Provide real-time visibility
- ✅ Enable better decision-making
- ✅ Scale with your business
- ✅ Maintain complete audit trail
- ✅ Work on mobile/tablet/desktop

**Let's revolutionize your inventory management!** 🚀

---

**Version:** 6.0.0-custom  
**Date:** January 2026  
**Status:** Ready for Deployment
