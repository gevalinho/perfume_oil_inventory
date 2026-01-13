# 📊 DATA MIGRATION GUIDE
## Moving from Figma Make to Local Development

This guide will help you migrate all your data from the Figma Make environment to your local PostgreSQL/Supabase database.

---

## 🎯 OVERVIEW

Your current data is stored in two places:
1. **localStorage** (frontend) - Products, purchases, sales, transfers, audits
2. **Supabase PostgreSQL** (backend) - User enrollments, Zoho mappings

We'll migrate both to your local environment.

---

## 📦 WHAT DATA NEEDS TO BE MIGRATED?

### Frontend Data (localStorage):
- ✅ Products
- ✅ Purchases
- ✅ Sales
- ✅ Transfers
- ✅ Dispensing records
- ✅ Audits

### Backend Data (Supabase):
- ✅ User enrollments
- ✅ Zoho product mappings
- ✅ Locations
- ✅ Categories

---

## 🛠️ MIGRATION METHODS

### Method 1: Automated Export/Import (Recommended)

#### Step 1: Export from Figma Make

Open your browser console (F12) on the Figma Make app and run:

```javascript
// Export all localStorage data
const exportData = () => {
  const data = {
    products: JSON.parse(localStorage.getItem('products') || '[]'),
    purchases: JSON.parse(localStorage.getItem('purchases') || '[]'),
    sales: JSON.parse(localStorage.getItem('sales') || '[]'),
    transfers: JSON.parse(localStorage.getItem('transfers') || '[]'),
    dispensing: JSON.parse(localStorage.getItem('dispensing') || '[]'),
    audits: JSON.parse(localStorage.getItem('audits') || '[]'),
    zoho_mappings: JSON.parse(localStorage.getItem('zoho_product_mappings') || '[]'),
    locations: JSON.parse(localStorage.getItem('locations') || '[]'),
    categories: JSON.parse(localStorage.getItem('categories') || '[]')
  }
  
  // Download as JSON file
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `perfume-inventory-export-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  
  console.log('✅ Data exported! Check your downloads.')
  return data
}

// Run the export
const myData = exportData()

// Also log to console for backup
console.log('BACKUP DATA:', JSON.stringify(myData, null, 2))
```

**This will download a JSON file** with all your data.

---

#### Step 2: Import to Local Environment

1. **Save the downloaded file** as `data-export.json` in your project root

2. **Create import script** `scripts/import-data.ts`:

```typescript
import fs from 'fs'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL!
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function importData() {
  console.log('📥 Starting data import...\n')
  
  // Read exported data
  const rawData = fs.readFileSync('data-export.json', 'utf-8')
  const data = JSON.parse(rawData)
  
  let stats = {
    products: 0,
    purchases: 0,
    sales: 0,
    transfers: 0,
    dispensing: 0,
    audits: 0,
    zoho_mappings: 0
  }
  
  // Import Products
  if (data.products?.length > 0) {
    console.log(`📦 Importing ${data.products.length} products...`)
    
    for (const product of data.products) {
      // Store in KV store format
      const kvKey = `product:${product.id}`
      // Call your API endpoint
      const response = await fetch(`${supabaseUrl}/functions/v1/make-server-a1b58019/api/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`
        },
        body: JSON.stringify(product)
      })
      
      if (response.ok) {
        stats.products++
      } else {
        console.error(`❌ Failed to import product: ${product.name}`)
      }
    }
  }
  
  // Import Purchases
  if (data.purchases?.length > 0) {
    console.log(`🛒 Importing ${data.purchases.length} purchases...`)
    
    for (const purchase of data.purchases) {
      const response = await fetch(`${supabaseUrl}/functions/v1/make-server-a1b58019/api/purchases`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`
        },
        body: JSON.stringify(purchase)
      })
      
      if (response.ok) stats.purchases++
    }
  }
  
  // Import Sales
  if (data.sales?.length > 0) {
    console.log(`💰 Importing ${data.sales.length} sales...`)
    
    for (const sale of data.sales) {
      const response = await fetch(`${supabaseUrl}/functions/v1/make-server-a1b58019/api/sales`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`
        },
        body: JSON.stringify(sale)
      })
      
      if (response.ok) stats.sales++
    }
  }
  
  // Import Transfers
  if (data.transfers?.length > 0) {
    console.log(`🔄 Importing ${data.transfers.length} transfers...`)
    
    for (const transfer of data.transfers) {
      const response = await fetch(`${supabaseUrl}/functions/v1/make-server-a1b58019/api/transfers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`
        },
        body: JSON.stringify(transfer)
      })
      
      if (response.ok) stats.transfers++
    }
  }
  
  // Import Dispensing
  if (data.dispensing?.length > 0) {
    console.log(`⚗️ Importing ${data.dispensing.length} dispensing records...`)
    
    for (const disp of data.dispensing) {
      const response = await fetch(`${supabaseUrl}/functions/v1/make-server-a1b58019/api/dispensing`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`
        },
        body: JSON.stringify(disp)
      })
      
      if (response.ok) stats.dispensing++
    }
  }
  
  // Import Audits
  if (data.audits?.length > 0) {
    console.log(`📋 Importing ${data.audits.length} audits...`)
    
    for (const audit of data.audits) {
      const response = await fetch(`${supabaseUrl}/functions/v1/make-server-a1b58019/api/audits`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`
        },
        body: JSON.stringify(audit)
      })
      
      if (response.ok) stats.audits++
    }
  }
  
  // Import Zoho Product Mappings (direct to PostgreSQL)
  if (data.zoho_mappings?.length > 0) {
    console.log(`🔗 Importing ${data.zoho_mappings.length} Zoho mappings...`)
    
    const { data: mappings, error } = await supabase
      .from('zoho_product_mapping')
      .insert(data.zoho_mappings)
    
    if (!error) {
      stats.zoho_mappings = data.zoho_mappings.length
    } else {
      console.error('❌ Error importing Zoho mappings:', error)
    }
  }
  
  // Print summary
  console.log('\n✅ IMPORT COMPLETE!')
  console.log('==================')
  console.log(`Products:       ${stats.products}`)
  console.log(`Purchases:      ${stats.purchases}`)
  console.log(`Sales:          ${stats.sales}`)
  console.log(`Transfers:      ${stats.transfers}`)
  console.log(`Dispensing:     ${stats.dispensing}`)
  console.log(`Audits:         ${stats.audits}`)
  console.log(`Zoho Mappings:  ${stats.zoho_mappings}`)
  console.log('==================')
}

importData().catch(console.error)
```

3. **Run the import**:

```bash
# Add to package.json scripts
npm run import-data
```

---

### Method 2: Manual PostgreSQL Import

If you prefer direct database access:

#### Step 1: Export to SQL Format

Create `scripts/generate-sql.ts`:

```typescript
import fs from 'fs'

const data = JSON.parse(fs.readFileSync('data-export.json', 'utf-8'))

let sql = '-- Perfume Inventory Data Import\n\n'

// Products
sql += '-- Products\n'
data.products?.forEach((p: any) => {
  sql += `INSERT INTO products (id, name, category_id, unit, wac, reorder_level) 
VALUES ('${p.id}', '${p.name.replace(/'/g, "''")}', '${p.categoryId}', '${p.unit}', ${p.wac || 0}, ${p.reorderLevel || 0});\n`
})

// Save SQL file
fs.writeFileSync('data-import.sql', sql)
console.log('✅ SQL file generated: data-import.sql')
```

#### Step 2: Run SQL in Supabase

```bash
# Using Supabase CLI
supabase db push < data-import.sql

# Or via Supabase Dashboard
# Go to SQL Editor and paste the contents
```

---

## 🔄 ZOHO BOOKS INTEGRATION MIGRATION

Your Zoho integration settings need to be migrated separately:

### Step 1: Export Zoho Credentials

From Figma Make, copy your Zoho credentials:
- Organization ID
- Client ID
- Client Secret
- Refresh Token
- Webhook Secret

### Step 2: Set Supabase Secrets

```bash
# Set secrets in your Supabase project
supabase secrets set ZOHO_ORGANIZATION_ID="your_org_id"
supabase secrets set ZOHO_CLIENT_ID="your_client_id"
supabase secrets set ZOHO_CLIENT_SECRET="your_client_secret"
supabase secrets set ZOHO_REFRESH_TOKEN="your_refresh_token"
supabase secrets set ZOHO_WEBHOOK_SECRET="your_webhook_secret"
```

### Step 3: Update Webhook URL in Zoho Books

1. Go to **Zoho Books** > **Settings** > **Webhooks**
2. Update webhook URL to your new endpoint:
   ```
   https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-a1b58019/zoho/webhook
   ```
3. Test the webhook

---

## 📋 POST-MIGRATION CHECKLIST

After migration, verify:

- [ ] All products imported correctly
- [ ] Stock levels match at all locations
- [ ] Purchase history is complete
- [ ] Sales records are accurate
- [ ] Transfers are logged
- [ ] Zoho product mappings work
- [ ] Webhook receives test invoice
- [ ] Stock deduction works automatically

---

## 🧪 TESTING THE MIGRATION

### Test 1: Verify Product Count

```javascript
// In browser console
const products = await fetch('http://localhost:3000/api/products')
const data = await products.json()
console.log(`Total products: ${data.data.length}`)
```

### Test 2: Check Stock Levels

Go to **Stock Levels** view and verify quantities match your spreadsheet.

### Test 3: Zoho Integration

1. Create a test invoice in Zoho Books
2. Go to **Zoho Integration** tab
3. Click **"Sync Invoices"**
4. Verify stock is deducted

---

## 🆘 TROUBLESHOOTING

### Issue: "Data not appearing after import"

**Solution:**
```bash
# Clear browser cache
# Hard refresh (Ctrl+Shift+R)
# Check browser console for errors
```

### Issue: "Zoho webhook not working"

**Solution:**
1. Check webhook URL is correct
2. Verify secrets are set: `supabase secrets list`
3. Check function logs: `supabase functions logs make-server-a1b58019`

### Issue: "Duplicate key violations"

**Solution:**
```sql
-- Clear tables before reimporting
DELETE FROM zoho_product_mapping;
-- Then run import again
```

---

## 💾 BACKUP STRATEGY

Before migration:

1. **Export current data** (Method 1 above)
2. **Save to multiple locations**:
   - Local computer
   - Cloud storage (Google Drive, Dropbox)
   - USB drive
3. **Take Supabase snapshot**:
   ```bash
   supabase db dump > backup-$(date +%Y%m%d).sql
   ```

---

## 📊 DATA MAPPING REFERENCE

### localStorage → Supabase KV Store

| localStorage Key | KV Store Prefix | API Endpoint |
|-----------------|----------------|--------------|
| `products` | `product:` | `/api/products` |
| `purchases` | `purchase:` | `/api/purchases` |
| `sales` | `sale:` | `/api/sales` |
| `transfers` | `transfer:` | `/api/transfers` |
| `dispensing` | `dispense:` | `/api/dispensing` |
| `audits` | `audit:` | `/api/audits` |
| `locations` | `location:` | `/api/locations` |
| `categories` | `category:` | `/api/categories` |

### Zoho Mappings → PostgreSQL

| localStorage | PostgreSQL Table | Columns |
|-------------|------------------|---------|
| `zoho_product_mappings` | `zoho_product_mapping` | `internal_product_id`, `zoho_item_id`, `location` |

---

## 🎯 FINAL STEPS

After successful migration:

1. **Test all features** in local environment
2. **Verify Zoho sync** is working
3. **Train your team** on the new system
4. **Keep Figma Make as backup** for 1-2 weeks
5. **Monitor for any issues**

---

## 📞 NEED HELP?

If you encounter issues:

1. Check browser console for errors (F12)
2. Check Supabase function logs: `supabase functions logs make-server-a1b58019`
3. Verify database connection
4. Review this guide again

---

**Good luck with your migration! 🚀**

Your data is the most valuable asset - take your time and test thoroughly before going live.
