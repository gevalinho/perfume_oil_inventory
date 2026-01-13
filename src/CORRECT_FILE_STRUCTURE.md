# 📁 CORRECT PROJECT FILE STRUCTURE

## Complete File Listing for Local Setup

Use this as your checklist when copying files from Figma Make to your local environment.

---

## 🗂️ ROOT FILES

```
/
├── App.tsx                          ✅ Main application entry
├── package.json                     ✅ Dependencies (already created)
├── README.md                        ✅ Documentation (already created)
├── SETUP_GUIDE.sh                   ✅ Setup script (already created)
├── MIGRATION_GUIDE.md               ✅ Migration guide (already created)
├── .env.example                     📝 Created by setup script
├── .gitignore                       📝 Created by setup script
├── vite.config.ts                   📝 Created by setup script
├── tsconfig.json                    📝 Created by setup script
├── tailwind.config.js               📝 Created by setup script
├── postcss.config.js                📝 Created by setup script
└── index.html                       📝 Created by setup script
```

---

## 📦 SOURCE CODE STRUCTURE

### `/src/` - Main Source Directory

```
/src/
├── main.tsx                         📝 Created by setup script
└── App.tsx                          ⚠️  COPY FROM FIGMA MAKE
```

---

### `/components/` - React Components

```
/components/
├── BulkInventory.tsx                ⚠️  COPY
├── CacheWarning.tsx                 ⚠️  COPY
├── ContainerInventory.tsx           ⚠️  COPY
├── DispenseForm.tsx                 ⚠️  COPY
├── Header.tsx                       ⚠️  COPY
├── InvoiceSync.tsx                  ⚠️  COPY (Zoho invoice sync)
├── Login.tsx                        ⚠️  COPY
├── PWAInstallPrompt.tsx             ⚠️  COPY
├── TransactionHistory.tsx           ⚠️  COPY
├── ZohoIntegration.tsx              ⚠️  COPY (older version, may be unused)
│
├── alerts/
│   ├── ExpiryAlerts.tsx             ⚠️  COPY
│   ├── LowStockAlerts.tsx           ⚠️  COPY
│   └── ReorderAlerts.tsx            ⚠️  COPY
│
├── common/
│   ├── DateRangeFilter.tsx          ⚠️  COPY
│   ├── ExportButton.tsx             ⚠️  COPY
│   ├── FilterPanel.tsx              ⚠️  COPY
│   ├── LoadingState.tsx             ⚠️  COPY
│   ├── Pagination.tsx               ⚠️  COPY
│   └── SearchBar.tsx                ⚠️  COPY
│
├── figma/
│   └── ImageWithFallback.tsx        🔒 PROTECTED - DO NOT MODIFY
│
├── integrations/
│   └── ZohoIntegration.tsx          ⚠️  COPY (main Zoho component)
│
├── inventory/
│   ├── AuditsView.tsx               ⚠️  COPY
│   ├── CategoriesView.tsx           ⚠️  COPY
│   ├── Dashboard.tsx                ⚠️  COPY
│   ├── DispensingView.tsx           ⚠️  COPY
│   ├── LocationsView.tsx            ⚠️  COPY
│   ├── ProductsView.tsx             ⚠️  COPY
│   ├── PurchasesView.tsx            ⚠️  COPY
│   ├── SalesView.tsx                ⚠️  COPY
│   ├── StockLevelsView.tsx          ⚠️  COPY
│   ├── TransfersView.tsx            ⚠️  COPY
│   └── ValuationReport.tsx          ⚠️  COPY
│
├── settings/
│   ├── RoleManagement.tsx           ⚠️  COPY
│   └── UserEnrollment.tsx           ⚠️  COPY
│
├── tools/
│   └── DatabaseViewer.tsx           ⚠️  COPY
│
└── ui/
    ├── button.tsx                   ⚠️  COPY
    ├── checkbox.tsx                 ⚠️  COPY
    ├── input.tsx                    ⚠️  COPY
    ├── select.tsx                   ⚠️  COPY
    └── textarea.tsx                 ⚠️  COPY
```

---

### `/contexts/` - React Context Providers

```
/contexts/
└── AuthContext.tsx                  ⚠️  COPY
```

---

### `/hooks/` - Custom React Hooks

```
/hooks/
├── useDebounce.ts                   ⚠️  COPY
├── usePagination.ts                 ⚠️  COPY
└── usePermissions.ts                ⚠️  COPY
```

---

### `/utils/` - Utility Functions

```
/utils/
├── api/
│   └── inventory.ts                 ⚠️  COPY (API client)
│
├── formatters.ts                    ⚠️  COPY
└── supabase/
    └── info.tsx                     ⚠️  COPY (Supabase config)
```

---

### `/styles/` - CSS Styles

```
/styles/
└── globals.css                      ⚠️  COPY
```

---

## 🔧 BACKEND (SUPABASE EDGE FUNCTIONS)

```
/supabase/functions/
└── make-server-a1b58019/
    └── server/
        ├── index.tsx                ⚠️  COPY (Main server)
        ├── adjustments-api.tsx      ⚠️  COPY
        ├── dispensing-api.tsx       ⚠️  COPY
        ├── inventory-api.tsx        ⚠️  COPY
        ├── kv_store.tsx             🔒 PROTECTED - DO NOT MODIFY
        ├── purchases-api.tsx        ⚠️  COPY
        ├── reports-api.tsx          ⚠️  COPY
        ├── sales-api.tsx            ⚠️  COPY
        ├── schema.ts                ⚠️  COPY
        ├── transfers-api.tsx        ⚠️  COPY
        └── zoho-integration.tsx     ⚠️  COPY
```

---

## 📋 COPY CHECKLIST

### Frontend Components to Copy:

#### Main App
- [ ] `/App.tsx`

#### Components Root
- [ ] `/components/BulkInventory.tsx`
- [ ] `/components/CacheWarning.tsx`
- [ ] `/components/ContainerInventory.tsx`
- [ ] `/components/DispenseForm.tsx`
- [ ] `/components/Header.tsx`
- [ ] `/components/InvoiceSync.tsx` ⭐
- [ ] `/components/Login.tsx`
- [ ] `/components/PWAInstallPrompt.tsx`
- [ ] `/components/TransactionHistory.tsx`
- [ ] `/components/ZohoIntegration.tsx` (optional - older version)

#### Alerts
- [ ] `/components/alerts/ExpiryAlerts.tsx`
- [ ] `/components/alerts/LowStockAlerts.tsx`
- [ ] `/components/alerts/ReorderAlerts.tsx`

#### Common
- [ ] `/components/common/DateRangeFilter.tsx`
- [ ] `/components/common/ExportButton.tsx`
- [ ] `/components/common/FilterPanel.tsx`
- [ ] `/components/common/LoadingState.tsx`
- [ ] `/components/common/Pagination.tsx`
- [ ] `/components/common/SearchBar.tsx`

#### Integrations (Zoho)
- [ ] `/components/integrations/ZohoIntegration.tsx` ⭐ MAIN ZOHO COMPONENT

#### Inventory
- [ ] `/components/inventory/AuditsView.tsx`
- [ ] `/components/inventory/CategoriesView.tsx`
- [ ] `/components/inventory/Dashboard.tsx`
- [ ] `/components/inventory/DispensingView.tsx`
- [ ] `/components/inventory/LocationsView.tsx`
- [ ] `/components/inventory/ProductsView.tsx`
- [ ] `/components/inventory/PurchasesView.tsx`
- [ ] `/components/inventory/SalesView.tsx`
- [ ] `/components/inventory/StockLevelsView.tsx`
- [ ] `/components/inventory/TransfersView.tsx`
- [ ] `/components/inventory/ValuationReport.tsx`

#### Settings
- [ ] `/components/settings/RoleManagement.tsx`
- [ ] `/components/settings/UserEnrollment.tsx`

#### Tools
- [ ] `/components/tools/DatabaseViewer.tsx`

#### UI
- [ ] `/components/ui/button.tsx`
- [ ] `/components/ui/checkbox.tsx`
- [ ] `/components/ui/input.tsx`
- [ ] `/components/ui/select.tsx`
- [ ] `/components/ui/textarea.tsx`

#### Contexts
- [ ] `/contexts/AuthContext.tsx`

#### Hooks
- [ ] `/hooks/useDebounce.ts`
- [ ] `/hooks/usePagination.ts`
- [ ] `/hooks/usePermissions.ts`

#### Utils
- [ ] `/utils/api/inventory.ts`
- [ ] `/utils/formatters.ts`
- [ ] `/utils/supabase/info.tsx`

#### Styles
- [ ] `/styles/globals.css`

### Backend Files to Copy:

- [ ] `/supabase/functions/server/index.tsx`
- [ ] `/supabase/functions/server/adjustments-api.tsx`
- [ ] `/supabase/functions/server/dispensing-api.tsx`
- [ ] `/supabase/functions/server/inventory-api.tsx`
- [ ] `/supabase/functions/server/purchases-api.tsx`
- [ ] `/supabase/functions/server/reports-api.tsx`
- [ ] `/supabase/functions/server/sales-api.tsx`
- [ ] `/supabase/functions/server/schema.ts`
- [ ] `/supabase/functions/server/transfers-api.tsx`
- [ ] `/supabase/functions/server/zoho-integration.tsx` ⭐

---

## 🔍 ZOHO INTEGRATION FILES (IMPORTANT)

The Zoho integration consists of these key files:

1. **`/components/integrations/ZohoIntegration.tsx`** 
   - Main Zoho settings/configuration component
   - Used in App.tsx as the "Zoho Integration" tab
   
2. **`/components/InvoiceSync.tsx`**
   - Invoice fetching and processing
   - May be integrated into ZohoIntegration component
   
3. **`/supabase/functions/server/zoho-integration.tsx`**
   - Backend API for Zoho Books
   - Handles OAuth, webhooks, invoice sync
   - Product mapping logic

---

## 🚫 FILES TO SKIP

These files are auto-generated by the setup script:

- `/.env`
- `/vite.config.ts`
- `/tsconfig.json`
- `/tailwind.config.js`
- `/postcss.config.js`
- `/index.html`
- `/src/main.tsx`

These files are protected (don't exist in Figma Make):

- `/components/figma/ImageWithFallback.tsx`
- `/supabase/functions/server/kv_store.tsx`
- `/utils/supabase/info.tsx` (exists but may be template)

---

## 📝 QUICK COPY COMMANDS

If you export from Figma Make as a ZIP:

```bash
# Extract and copy frontend
unzip figma-make-export.zip
cd figma-make-export

# Copy all components
cp -r components/ ../perfume-inventory/src/
cp -r contexts/ ../perfume-inventory/src/
cp -r hooks/ ../perfume-inventory/src/
cp -r utils/ ../perfume-inventory/src/
cp -r styles/ ../perfume-inventory/src/

# Copy main app
cp App.tsx ../perfume-inventory/src/

# Copy backend
cp -r supabase/functions/server/*.tsx ../perfume-inventory/supabase/functions/make-server-a1b58019/
```

---

## ✅ VERIFICATION

After copying, verify these key Zoho files exist:

```bash
# Check Zoho integration files
ls -la src/components/integrations/ZohoIntegration.tsx
ls -la src/components/InvoiceSync.tsx
ls -la supabase/functions/make-server-a1b58019/zoho-integration.tsx

# If all three exist, you're good! ✅
```

---

## 🔄 UPDATED SETUP STEPS

1. Run `./SETUP_GUIDE.sh` to create project structure
2. **Copy files using this checklist** (not the old structure)
3. Verify Zoho files are in correct locations
4. Run `npm run dev`
5. Test Zoho integration tab

---

**This is the accurate file structure! Use this instead of the previous docs.** 🎯
