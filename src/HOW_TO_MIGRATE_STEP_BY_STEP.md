# 📖 How to Migrate Your Database - Step by Step Guide

## 🎯 What You'll Do

You'll move your inventory data from **localStorage** (temporary browser storage) to **PostgreSQL** (permanent cloud database). This takes about **5-10 minutes**.

---

## 📍 Step 1: Run the Database Schema in Supabase

### What to Do:
1. **Open a new browser tab** and go to: https://supabase.com/dashboard
2. **Sign in** to your Supabase account
3. **Select your project** from the list
4. On the left sidebar, click **"SQL Editor"**
5. You should see a blank SQL editor

### Copy the Schema:
1. **Go back to your inventory app**
2. **Open the file**: `/database-schema.sql` (you can find it in your project files)
3. **Select ALL the text** (Ctrl+A or Cmd+A)
4. **Copy it** (Ctrl+C or Cmd+C)

### Run the Schema:
1. **Go back to Supabase SQL Editor**
2. **Paste** the SQL code (Ctrl+V or Cmd+V)
3. **Click the green "RUN" button** at the bottom right
4. ✅ **Wait 3-5 seconds** - You should see success messages!

### What Success Looks Like:
```
✅ Database schema created successfully!

Tables created:
  - products
  - stock_levels
  - purchases
  - sales
  - transfers
  - dispensing_records
  - audits
  - audit_items
  - users
  - zoho_product_mapping
  - zoho_sync_log
  - low_stock_alerts
```

❌ **If you see an error**, see the Troubleshooting section below.

---

## 📍 Step 2: Verify Tables Were Created

### What to Do:
1. In Supabase, click **"Table Editor"** on the left sidebar
2. You should see **12 tables** listed:
   - products
   - stock_levels
   - purchases
   - sales
   - transfers
   - dispensing_records
   - audits
   - audit_items
   - users
   - zoho_product_mapping
   - zoho_sync_log
   - low_stock_alerts

3. **Click on the "products" table** to view it
4. It should be **empty** (no rows yet) - that's correct!

---

## 📍 Step 3: Access Database Migration in Your App

### What to Do:
1. **Go back to your inventory app**
2. Look at the **left sidebar menu**
3. Scroll down until you see **"Database Migration"** with a database icon 💾
4. **Click on "Database Migration"**

### What You'll See:
A screen with:
- 📊 **Migration status** at the top
- 🔍 **"Scan Local Data" button**
- ⬆️ **"Migrate to Database" button** (disabled at first)
- 📋 **Migration guide** at the bottom

---

## 📍 Step 4: Scan Your Local Data

### What to Do:
1. **Click the "Scan Local Data" button**
2. **Wait 1-2 seconds** while it scans your localStorage

### What You'll See:
A summary showing:
```
✅ Found in localStorage:
   - 45 Products
   - 120 Purchases
   - 85 Sales
   - 30 Transfers
   - 15 Dispensing Records
   - 5 Audits
   - 3 Users
```

(Your numbers will be different based on your actual data)

---

## 📍 Step 5: Migrate Your Data

### What to Do:
1. **Click the "Migrate to Database" button**
2. **Watch the progress bar** - it shows what's being migrated

### What You'll See:
```
Migrating... 25%
✓ Products migrated
✓ Stock levels calculated
✓ Purchases migrated
✓ Sales migrated
...
✓ Migration complete! 🎉
```

### How Long It Takes:
- Small database (< 100 items): **10-20 seconds**
- Medium database (100-500 items): **30-60 seconds**
- Large database (> 500 items): **1-2 minutes**

**⚠️ Don't close the browser during migration!**

---

## 📍 Step 6: Verify Migration Success

### In Your App:
1. Go to the **"Products" tab**
2. All your products should be there!
3. Go to the **"Sales" tab**
4. All your sales should be there!
5. Check **Dashboard** - All stats should be correct!

### In Supabase:
1. Go to **Table Editor** → **products**
2. You should see all your products listed
3. Click **stock_levels** - You should see quantities
4. Click **sales** - You should see your sales history

---

## ✅ Success Checklist

After migration, verify these:

- [ ] I can see all my products in the Products tab
- [ ] Stock levels are correct in the Dashboard
- [ ] Sales history is complete in the Sales tab
- [ ] Purchases are showing in the Purchases tab
- [ ] Transfers are showing in the Transfers tab
- [ ] No error messages in the browser console (F12)

---

## ❌ Troubleshooting

### Error: "Table already exists"

**Solution:**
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

### Error: "Foreign key constraint"

This means old tables exist with the wrong type. **Solution:**
1. Use the DROP TABLE commands above
2. Make sure ALL tables are deleted in Table Editor
3. Run the schema again fresh

---

### Migration Button is Grayed Out

**Solution:**
1. Click "Scan Local Data" first
2. Make sure you have data in localStorage
3. Check browser console (F12) for errors

---

### Migration Failed / Error During Migration

**Solution:**
1. **Don't panic!** Your localStorage data is still safe
2. Press F12 to open browser console
3. Look for red error messages
4. Copy the error message
5. Check if the database schema was run correctly in Supabase
6. Try migrating again

---

### Can't Find "Database Migration" Tab

**Solution:**
1. Refresh your browser (F5 or Cmd+R)
2. The app should automatically update
3. Look in the sidebar for "Database Migration" with a database icon 💾
4. If still not there, make sure you're using the latest version of the app

---

## 🎉 What Happens After Migration

### Immediate Benefits:
✅ **Multi-user access** - Multiple staff can use the app simultaneously
✅ **Real-time sync** - Changes appear instantly across all devices
✅ **No data loss** - Data is stored in the cloud, not your browser
✅ **Better performance** - PostgreSQL is faster than localStorage
✅ **Advanced reporting** - Can write SQL queries for custom reports

### Zoho Integration:
✅ **Automatic stock deductions** - Zoho invoices automatically update inventory
✅ **Complete audit trail** - Every deduction is logged with before/after quantities
✅ **Error tracking** - See which items failed to sync and why

---

## 📞 Need Help?

If you're stuck:

1. **Check the browser console** (Press F12 → Console tab)
2. **Look for red error messages**
3. **Check Supabase logs** (Dashboard → Logs)
4. **Review this guide again** - you might have missed a step

---

## 🔄 Can I Migrate Again?

**Yes!** If something goes wrong:

1. Drop all tables in Supabase
2. Run the schema again
3. Click "Scan Local Data" again
4. Click "Migrate to Database" again

Your localStorage data remains intact until you manually clear it!

---

## 🎊 You're Done!

Once you see **"Migration Complete!"** your inventory system is now:
- ✅ Running on PostgreSQL
- ✅ Ready for multi-user access
- ✅ Syncing with Zoho Books
- ✅ Production-ready!

**Welcome to your new cloud-based inventory system! 🚀**
