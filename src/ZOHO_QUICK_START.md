# ⚡ ZOHO INTEGRATION - QUICK START

## 🎯 **WHAT IT DOES:**
Staff create invoices in Zoho Books → Stock auto-deducts in inventory → Real-time sync!

---

## 🚀 **5-STEP SETUP:**

### **1. Add Database Tables (2 min)**
```sql
-- Run ZOHO_SCHEMA.sql in Supabase SQL Editor
-- Creates: zoho_product_mapping, zoho_sync_log tables
```

### **2. Add Secrets to Supabase (5 min)**
```
Supabase → Settings → Edge Functions → Secrets

ZOHO_ORGANIZATION_ID = [Your Zoho Org ID]
ZOHO_ACCESS_TOKEN = [OAuth token from Zoho]
ZOHO_WEBHOOK_SECRET = [From Step 3]
```

**Get Org ID:** Zoho Books → Settings → Organization Profile
**Get Token:** https://api-console.zoho.com/ → Self Client

### **3. Create Webhook in Zoho (3 min)**
```
Zoho Books → Settings → Webhooks → + Create

Name: Inventory Sync
URL: https://[PROJECT-ID].supabase.co/functions/v1/make-server-a1b58019/zoho/webhook
Events: ✅ Invoice Created, ✅ Invoice Paid
```

**Copy webhook secret** → Add to Supabase (update ZOHO_WEBHOOK_SECRET)

### **4. Map Products (15 min)**
In your app:
1. Go to **Zoho Integration** tab
2. Click **Product Mapping**
3. For each product:
   - Get Zoho Item ID (from URL in Zoho Books)
   - Select inventory product
   - Select location (usually "Store")
   - Click **Create Mapping**

### **5. Test It! (2 min)**
1. Click **Run Test** in Overview tab
2. OR create a small test invoice in Zoho Books
3. Check sync logs - should appear instantly!
4. Verify stock deducted

---

## ✅ **DAILY USAGE:**

### **For Sales Staff:**
1. Create invoice in Zoho Books (as usual!)
2. Mark as paid
3. **Done!** Inventory updates automatically

### **For Inventory Manager:**
1. Open inventory app
2. View real-time stock levels
3. Check sync logs if needed

---

## 📋 **HOW TO FIND ZOHO ITEM ID:**

1. Zoho Books → Items
2. Click product
3. Look at URL: `https://books.zoho.com/app#/items/982000000567093`
4. Copy the number: `982000000567093` ← This is the Item ID

---

## 🔍 **TROUBLESHOOTING:**

### **Problem: Product not syncing**
**Solution:** Map the product in Zoho Integration → Product Mapping

### **Problem: Webhook not working**
**Check:**
- Webhook URL correct?
- Webhook "Active" in Zoho?
- ZOHO_WEBHOOK_SECRET added?

### **Problem: Token expired**
**Solution:** Refresh token or generate new one at https://api-console.zoho.com/

---

## 📊 **MONITORING:**

**Check daily:** Zoho Integration → Overview → Sync stats
**Review weekly:** Sync Logs tab for errors
**Update:** Map new products as you add them

---

## 🎉 **SUCCESS:**

You'll know it works when:
✅ Invoice in Zoho appears in sync logs instantly
✅ Stock deducts automatically
✅ No manual data entry needed
✅ Staff only work in Zoho Books

---

## 📚 **FULL GUIDE:**
See `/ZOHO_INTEGRATION_GUIDE.md` for complete details!

---

**Setup time:** 30 minutes
**Time saved:** 10-20 hours/month
**Worth it?** Absolutely! 🚀
