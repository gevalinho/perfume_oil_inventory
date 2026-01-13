# 🌸 Perfume Inventory Management System
## Advanced Multi-Location Inventory System for Profragrance

A comprehensive, real-time inventory management system built specifically for perfume businesses with multi-location tracking, Zoho Books integration, and advanced reporting capabilities.

---

## ✨ KEY FEATURES

### 📦 **Inventory Management**
- ✅ Multi-location tracking (Warehouse, Store, Lab, Lekki)
- ✅ Multiple product categories (Niche, Designer, Diffusers, Bottles, Accessories, Raw Materials)
- ✅ Dual unit support (KG for oils, PIECES for bottles)
- ✅ Real-time stock updates across all locations
- ✅ Low stock alerts and reorder level tracking
- ✅ Weighted Average Cost (WAC) calculations
- ✅ Stock valuation by location and category

### 📊 **Transaction Management**
- ✅ Purchase order tracking with supplier management
- ✅ Daily sales recording with customer details
- ✅ Inter-location transfers with approval workflow
- ✅ Dispensing/usage tracking for raw materials
- ✅ Audit and variance tracking with adjustment notes

### 🔗 **Zoho Books Integration**
- ✅ Automatic inventory sync with Zoho Books
- ✅ Product mapping between internal and Zoho items
- ✅ Real-time webhook integration for invoice updates
- ✅ Automatic stock deduction when invoices are created
- ✅ Manual sync option for historical data
- ✅ Comprehensive sync logs and error tracking

### 👥 **Multi-User Support**
- ✅ Role-based access control (Admin, Manager, Staff)
- ✅ User enrollment and authentication system
- ✅ Real-time synchronization across devices
- ✅ Mobile-responsive design for on-the-go access
- ✅ Audit trail for all transactions

### 📈 **Reporting & Analytics**
- ✅ Dashboard with key metrics and alerts
- ✅ Stock level reports by location and category
- ✅ Purchase history and supplier analysis
- ✅ Sales trends and performance tracking
- ✅ Transfer logs and audit reports
- ✅ Excel export capabilities

---

## 🛠️ TECHNOLOGY STACK

### **Frontend**
- **React 18** with TypeScript
- **Tailwind CSS v4** for modern, responsive UI
- **Vite** for fast development and builds
- **Recharts** for data visualization
- **Lucide React** for icons
- **React Hook Form** for form management
- **Sonner** for toast notifications

### **Backend**
- **Supabase** for database and authentication
- **PostgreSQL** for relational data storage
- **Edge Functions** (Hono + Deno) for serverless API
- **KV Store** for high-performance data access

### **Integrations**
- **Zoho Books API** for accounting sync
- **Webhooks** for real-time updates
- **OAuth 2.0** for secure authentication

---

## 🚀 GETTING STARTED

### Prerequisites

- Node.js v18 or higher
- npm v9 or higher
- Supabase CLI (for backend deployment)
- Supabase account (free tier works)
- Zoho Books account (optional, for integration)

### Quick Start

1. **Clone/Download the repository**

2. **Run the setup script:**
   ```bash
   chmod +x SETUP_GUIDE.sh
   ./SETUP_GUIDE.sh
   ```

3. **Copy your source files:**
   - Copy all files from Figma Make to `src/`
   - Copy server files to `supabase/functions/make-server-a1b58019/`

4. **Configure environment:**
   ```bash
   # Create .env file
   cp .env.example .env
   
   # Edit .env with your Supabase credentials
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

5. **Install dependencies:**
   ```bash
   npm install
   ```

6. **Deploy Edge Functions:**
   ```bash
   supabase link --project-ref YOUR_PROJECT_ID
   supabase functions deploy make-server-a1b58019
   ```

7. **Set Zoho secrets (if using integration):**
   ```bash
   supabase secrets set ZOHO_ORGANIZATION_ID="your-org-id"
   supabase secrets set ZOHO_CLIENT_ID="your-client-id"
   supabase secrets set ZOHO_CLIENT_SECRET="your-client-secret"
   supabase secrets set ZOHO_REFRESH_TOKEN="your-refresh-token"
   supabase secrets set ZOHO_WEBHOOK_SECRET="your-webhook-secret"
   ```

8. **Start development server:**
   ```bash
   npm run dev
   ```

9. **Open browser:**
   ```
   http://localhost:3000
   ```

---

## 📚 DOCUMENTATION

- **[Setup Guide](./SETUP_GUIDE.sh)** - Automated setup script
- **[Migration Guide](./MIGRATION_GUIDE.md)** - Moving data from Figma Make
- **[API Documentation](#)** - Backend API reference (coming soon)
- **[User Manual](#)** - End-user documentation (coming soon)

---

## 🗂️ PROJECT STRUCTURE

```
perfume-inventory/
├── src/
│   ├── App.tsx                    # Main application component
│   ├── main.tsx                   # Entry point
│   ├── components/
│   │   ├── inventory/             # Inventory management components
│   │   │   ├── StockLevelsView.tsx
│   │   │   ├── PurchasesView.tsx
│   │   │   ├── SalesView.tsx
│   │   │   ├── TransfersView.tsx
│   │   │   ├── DispensingView.tsx
│   │   │   └── AuditsView.tsx
│   │   ├── common/                # Reusable components
│   │   │   ├── Pagination.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   └── Modal.tsx
│   │   └── zoho/                  # Zoho integration components
│   │       ├── ZohoIntegration.tsx
│   │       ├── ProductMapping.tsx
│   │       └── SyncLogs.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx        # Authentication context
│   ├── hooks/
│   │   └── usePagination.ts       # Pagination hook
│   ├── utils/
│   │   ├── api/
│   │   │   └── inventory.ts       # API client functions
│   │   └── supabase/
│   │       └── info.tsx           # Supabase config
│   └── styles/
│       └── globals.css            # Global styles
├── supabase/
│   └── functions/
│       └── make-server-a1b58019/
│           ├── index.tsx          # Main server entry
│           ├── inventory-api.tsx  # Inventory endpoints
│           ├── zoho-integration.tsx # Zoho integration
│           ├── kv_store.tsx       # KV store utilities
│           └── schema.ts          # Database schema
├── public/                        # Static assets
├── .env                           # Environment variables
├── package.json                   # Dependencies
├── vite.config.ts                 # Vite configuration
├── tailwind.config.js             # Tailwind configuration
└── tsconfig.json                  # TypeScript configuration
```

---

## 🔐 ENVIRONMENT VARIABLES

### Frontend (.env)
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Backend (Supabase Secrets)
```bash
ZOHO_ORGANIZATION_ID=your-zoho-org-id
ZOHO_CLIENT_ID=your-zoho-client-id
ZOHO_CLIENT_SECRET=your-zoho-client-secret
ZOHO_REFRESH_TOKEN=your-zoho-refresh-token
ZOHO_WEBHOOK_SECRET=your-webhook-secret
```

---

## 📊 DATABASE SCHEMA

### Main Tables

#### `user_enrollments`
Stores user registration and role information.

#### `zoho_product_mapping`
Maps internal products to Zoho Books items.

#### KV Store Prefixes
- `product:` - Product master data
- `location:` - Location definitions
- `category:` - Product categories
- `purchase:` - Purchase transactions
- `sale:` - Sales transactions
- `transfer:` - Transfer records
- `dispense:` - Dispensing records
- `audit:` - Audit records
- `inventory:` - Stock levels by product/location

---

## 🔌 API ENDPOINTS

### Inventory API (`/api`)

```
GET    /products              # List all products
POST   /products              # Create product
PUT    /products/:id          # Update product
DELETE /products/:id          # Delete product

GET    /purchases             # List purchases
POST   /purchases             # Create purchase
GET    /purchases/suppliers/recent  # Get recent suppliers

GET    /sales                 # List sales
POST   /sales                 # Create sale

GET    /transfers             # List transfers
POST   /transfers             # Create transfer

GET    /dispensing            # List dispensing records
POST   /dispensing            # Create dispensing

GET    /audits                # List audits
POST   /audits                # Create audit
PUT    /audits/:id            # Update audit

GET    /locations             # List locations
POST   /locations             # Create location

GET    /categories            # List categories
```

### Zoho Integration API (`/zoho`)

```
POST   /test-connection       # Test Zoho connection
POST   /sync-invoices         # Manual invoice sync
POST   /webhook               # Webhook receiver
GET    /mappings              # Get product mappings
POST   /mappings              # Create mapping
DELETE /mappings/:id          # Delete mapping
```

---

## 🧪 TESTING THE ZOHO INTEGRATION

### Test 1: Manual Sync
1. Create invoice in Zoho Books
2. Go to **Zoho Integration** tab
3. Set date range
4. Click **"Sync Invoices"**
5. Verify stock deduction in **Stock Levels**

### Test 2: Webhook (Real-time)
1. Create invoice in Zoho Books
2. Stock should automatically deduct within 5-10 seconds
3. Check **Sales** view for new record

### Test 3: Product Mapping
1. Go to **Zoho Integration** > **Product Mapping**
2. Select internal product
3. Select Zoho item
4. Choose location
5. Save mapping
6. Test with invoice creation

---

## 🛡️ SECURITY BEST PRACTICES

- ✅ Never commit `.env` files to Git
- ✅ Use Supabase secrets for sensitive data
- ✅ Enable Row Level Security (RLS) on tables
- ✅ Implement role-based access control
- ✅ Validate webhook signatures
- ✅ Use HTTPS for all API calls
- ✅ Regularly rotate API keys

---

## 📦 DEPLOYMENT

### Deploy to Vercel (Frontend)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Deploy to Netlify (Frontend)

```bash
# Build
npm run build

# Deploy dist/ folder via Netlify UI
```

### Edge Functions (Supabase)

```bash
# Deploy functions
supabase functions deploy make-server-a1b58019

# View logs
supabase functions logs make-server-a1b58019 --follow
```

---

## 🐛 TROUBLESHOOTING

### Issue: Backend not available

**Solution:**
1. Check Supabase function status
2. Verify environment variables
3. Check function logs: `supabase functions logs make-server-a1b58019`

### Issue: Zoho webhook not working

**Solution:**
1. Verify webhook URL in Zoho Books
2. Check webhook secret matches
3. Test connection in **Zoho Integration** tab

### Issue: Data not syncing

**Solution:**
1. Hard refresh (Ctrl+Shift+R)
2. Clear browser cache
3. Check browser console for errors

---

## 📈 ROADMAP

### Phase 1: Core Features ✅
- [x] Multi-location inventory
- [x] Purchase/Sales tracking
- [x] Transfer management
- [x] Audit system
- [x] Zoho Books integration

### Phase 2: Enhanced Features 🚧
- [ ] Barcode scanning
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Automated reorder suggestions
- [ ] Supplier portal

### Phase 3: Enterprise Features 📋
- [ ] Multi-company support
- [ ] Custom workflows
- [ ] API for third-party integrations
- [ ] Advanced reporting engine
- [ ] Machine learning for demand forecasting

---

## 🤝 CONTRIBUTING

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## 📄 LICENSE

This project is proprietary software developed for Profragrance.
Unauthorized copying or distribution is prohibited.

---

## 🙏 ACKNOWLEDGMENTS

- Built with ❤️ for Profragrance
- Powered by Supabase, React, and Zoho Books
- Developed in Figma Make environment

---

## 📞 SUPPORT

For support, please contact:
- Email: support@profragrance.com
- Documentation: [Migration Guide](./MIGRATION_GUIDE.md)

---

**Built with 🌸 for the perfume industry**
