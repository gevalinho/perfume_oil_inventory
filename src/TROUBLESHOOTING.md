# 🔧 TROUBLESHOOTING GUIDE

## ✅ **ERRORS FIXED:**

### **Error 1: "Cannot read properties of undefined (reading 'onProductsChange')"**
**Status:** ✅ FIXED
**Solution:** Made callbacks parameter optional in `initializeRealtimeSubscriptions()`

### **Error 2: "Multiple GoTrueClient instances detected"**
**Status:** ✅ FIXED
**Solution:** Implemented singleton pattern in Supabase client

---

## 🚨 **COMMON ERRORS & SOLUTIONS:**

### **Error: "relation 'products' does not exist"**
**Cause:** Database tables not created yet
**Solution:**
1. Open Supabase SQL Editor
2. Run `/database/schema.sql`
3. Refresh your app

### **Error: "No real-time updates happening"**
**Cause:** Real-time replication not enabled
**Solution:**
1. Go to Supabase → Database → Replication
2. Enable replication for all tables
3. Save and refresh app

### **Error: "Failed to fetch" or network errors**
**Cause:** Invalid Supabase credentials or network issue
**Solution:**
1. Check `/utils/supabase/info.tsx` has correct values
2. Verify your Supabase project is active
3. Check internet connection

### **Error: "Sync status shows offline (red)"**
**Cause:** WebSocket connection failed
**Solution:**
1. Check browser console for errors
2. Verify Supabase project is running
3. Try refreshing the page
4. Check firewall/network restrictions

### **Error: "Products not loading"**
**Cause:** Empty database or query error
**Solution:**
1. Import products via CSV
2. Or manually add a test product
3. Check browser console for SQL errors

---

## 🔍 **DEBUGGING TIPS:**

### **Check Database Connection:**
```javascript
// Open browser console (F12) and run:
import { supabase } from './utils/supabase/client'
const { data, error } = await supabase.from('products').select('*')
console.log('Products:', data, 'Error:', error)
```

### **Check Real-time Status:**
```javascript
// In browser console:
import { realtimeManager } from './utils/realtime/subscriptions'
console.log(realtimeManager.getStatus())
```

### **Test Database Query:**
In Supabase SQL Editor:
```sql
-- Should return 4 locations
SELECT * FROM locations;

-- Should return 6 categories
SELECT * FROM categories;

-- Check if products exist
SELECT COUNT(*) FROM products;
```

---

## ⚠️ **IMPORTANT CHECKS:**

### **Before Starting App:**
- [ ] Supabase project is active and running
- [ ] Database tables created (run schema.sql)
- [ ] Real-time replication enabled for all tables
- [ ] Internet connection is stable

### **If App Won't Load:**
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for red errors
4. Copy error message
5. Check solutions below

---

## 🐛 **SPECIFIC ERROR SOLUTIONS:**

### **"RLS policy violation"**
**Cause:** Row Level Security blocking access
**Solution:** 
- We're not using RLS yet
- If you enabled it, disable for now
- In Supabase → Authentication → Policies

### **"Invalid JWT"**
**Cause:** Auth token expired or invalid
**Solution:**
1. Sign out and sign back in
2. Clear browser localStorage
3. Refresh page

### **"Network request failed"**
**Cause:** Supabase project paused or network issue
**Solution:**
1. Go to Supabase dashboard
2. Check project status (should be active)
3. If paused, unpause it
4. Check your internet connection

### **"Duplicate key value violates unique constraint"**
**Cause:** Trying to insert duplicate SKU/barcode
**Solution:**
- Use unique SKU codes
- Or leave SKU blank for auto-generation

---

## 📊 **PERFORMANCE CHECKS:**

### **Slow Queries?**
Run in Supabase SQL Editor:
```sql
-- Update statistics (makes queries faster)
ANALYZE products;
ANALYZE inventory;
ANALYZE sales;
ANALYZE purchases;
```

### **Too Many Connections?**
```sql
-- Check active connections
SELECT count(*) FROM pg_stat_activity;
```

If > 20, you might have too many browser tabs open. Close extras.

---

## 🔄 **RESET OPTIONS:**

### **Reset Database (DANGER!):**
```sql
-- WARNING: This deletes ALL data!
DROP TABLE IF EXISTS audit_items CASCADE;
DROP TABLE IF EXISTS audits CASCADE;
DROP TABLE IF EXISTS dispensing CASCADE;
DROP TABLE IF EXISTS transfers CASCADE;
DROP TABLE IF EXISTS sales CASCADE;
DROP TABLE IF EXISTS purchases CASCADE;
DROP TABLE IF EXISTS inventory CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS locations CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Then re-run schema.sql
```

### **Reset App Data (Safe):**
1. Open DevTools → Application → Local Storage
2. Clear all `perfume-inventory-*` keys
3. Refresh page
4. Data will reload from Supabase

---

## 🆘 **STILL STUCK?**

### **Check These in Order:**
1. [ ] Database tables exist (run schema.sql)
2. [ ] Real-time enabled (Database → Replication)
3. [ ] No console errors (F12 → Console)
4. [ ] Supabase project active (check dashboard)
5. [ ] Internet connection working
6. [ ] Browser cache cleared (Ctrl+Shift+R)

### **Last Resort:**
1. Export backup (if you have data)
2. Drop all tables
3. Re-run schema.sql from scratch
4. Refresh app
5. Re-import data

---

## 📞 **GETTING HELP:**

When reporting issues, include:
1. **Error message** (copy from console)
2. **When it happens** (on load, on action, etc.)
3. **What you were doing** (clicking button, importing CSV, etc.)
4. **Browser & version** (Chrome 120, Firefox 121, etc.)
5. **Console logs** (F12 → Console → screenshot)

---

## ✅ **HEALTH CHECK:**

Your system is healthy if:
- ✅ Green "Live Sync" indicator in header
- ✅ Products load in < 1 second
- ✅ Real-time updates work in dual-browser test
- ✅ No red errors in console
- ✅ All operations (add, edit, delete) work

If ALL these pass, you're production-ready! 🚀

---

## 🎓 **PREVENTIVE MAINTENANCE:**

### **Weekly:**
- [ ] Take database backup
- [ ] Check query performance
- [ ] Monitor storage usage

### **Monthly:**
- [ ] Review and archive old audits
- [ ] Update product reorder levels
- [ ] Verify inventory accuracy

### **Quarterly:**
- [ ] Full system backup
- [ ] Performance optimization
- [ ] Security review

---

**Need more help?** Check the browser console - every operation is logged with ✅ or ❌
