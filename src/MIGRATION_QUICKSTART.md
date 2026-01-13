# 🚀 Database Migration Quick Start Guide

## ✅ What's Fixed

The foreign key constraint error has been resolved! The schema now uses **TEXT** type consistently for all IDs, matching your localStorage data structure.

## 📋 Step-by-Step Migration Process

### **Step 1: Run the Database Schema** (5 minutes)

1. **Open your Supabase project** at https://supabase.com/dashboard
2. **Go to SQL Editor** (left sidebar)
3. **Copy the entire `/database-schema.sql` file** from your project
4. **Paste it** into the SQL Editor
5. **Click "RUN"** button

✅ **Expected Result**: You should see success messages saying tables were created.

---

### **Step 2: Verify Tables Created** (2 minutes)

1. Go to **Table Editor** in Supabase
2. You should see these tables:
   - ✅ products
   - ✅ stock_levels
   - ✅ purchases
   - ✅ sales
   - ✅ transfers
   - ✅ dispensing_records
   - ✅ audits
   - ✅ audit_items
   - ✅ users
   - ✅ zoho_product_mapping
   - ✅ zoho_sync_log
   - ✅ low_stock_alerts

---

### **Step 3: Migrate Your Data** (In the app)

1. **Open your inventory app**
2. **Go to Settings → Database Migration**
3. **Click "Scan Local Data"** to analyze your localStorage
4. **Review the summary** (how many products, sales, etc.)
5. **Click "Migrate to Database"**
6. **Wait for completion** (usually 1-2 minutes)

---

### **Step 4: Verify Migration Success**

1. In Supabase **Table Editor**, click on `products` table
2. You should see all your products with TEXT IDs (not UUIDs)
3. Check `stock_levels` - should have your inventory quantities
4. Check `sales` - should have your sales history

---

## 🔧 Troubleshooting

### **Error: "Table already exists"**

The schema has a `DROP TABLE IF EXISTS` section at the top. If you still get this error:

1. In Supabase SQL Editor, run this first:

```sql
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
```

2. Then run the full schema again.

---

### **Error: "Foreign key constraint failed"**

This means you have old tables with UUID types. Solution:

1. Drop all tables using the SQL above
2. Make sure all tables are gone in Table Editor
3. Run the schema again fresh

---

### **Migration fails in the app**

Check browser console (F12) for errors. Common issues:

- **Network error**: Check your internet connection
- **Permission error**: Make sure RLS policies are set correctly (the schema handles this)
- **Data format error**: Some localStorage data might be corrupted

---

## 📊 Data Structure

### **ID Format**
- All IDs are **TEXT** (not UUID)
- Example product ID: `"prod_123"` or `"CREED-AVE-100"`
- Example sale ID: `"sale_456"` or `"S-2025-001"`

### **Locations**
- `warehouse`
- `store`
- `lab`
- `lekki`

### **Product Categories**
- Niche
- Designer
- Diffusers
- Bottles
- Accessories
- Raw Materials

### **Units**
- `KG` (for oils)
- `PIECES` (for bottles)

---

## 🎯 Zoho Integration Post-Migration

After successful migration:

1. The Zoho integration will work with PostgreSQL
2. New sales from Zoho will be automatically recorded in `sales` table
3. Stock levels in `stock_levels` will be automatically updated
4. All deductions are tracked with before/after quantities

---

## ✅ Verification Checklist

- [ ] Database schema runs without errors
- [ ] All 12 tables exist in Supabase
- [ ] Migration completes successfully in the app
- [ ] Products visible in Products tab
- [ ] Stock levels match your expectations
- [ ] Sales history is preserved
- [ ] Transfers history is preserved
- [ ] Zoho sync continues to work

---

## 🆘 Need Help?

If you encounter any issues:

1. Check the browser console (F12 → Console tab)
2. Check Supabase logs (Dashboard → Logs)
3. The app shows detailed error messages during migration
4. All data remains in localStorage until you confirm it's working

---

## 🎉 Success!

Once migration is complete:

- ✅ Your app now uses PostgreSQL instead of localStorage
- ✅ Multiple users can access real-time data
- ✅ No more risk of losing data on browser clear
- ✅ Better performance and reporting
- ✅ Zoho integration tracks complete audit trail

**Your inventory system is now production-ready!** 🚀
