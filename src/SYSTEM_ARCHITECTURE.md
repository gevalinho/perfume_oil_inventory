# Custom Perfume Inventory Management System - Architecture

## 🎯 System Overview

A comprehensive multi-location inventory management system for perfume business operations.

---

## 📊 Database Schema

### 1. **Locations Table**
```
locations: {
  id: string (UUID)
  name: string (Warehouse, Store, Lab, Lekki)
  code: string (WH, ST, LB, LK)
  description: string
  isActive: boolean
  createdAt: timestamp
}
```

### 2. **Product Categories**
```
categories: {
  id: string
  name: string (Niche, Designer, Diffuser, Bottles, Accessories, Raw Materials)
  code: string (NICHE, DESIGNER, DIFF, BOTTLE, ACCESS, RAW)
  unit: string (KG, PIECES)
  isActive: boolean
}
```

### 3. **Products**
```
products: {
  id: string
  name: string
  categoryId: string
  gender: string (Male, Female, Unisex)
  unit: string (KG, PIECES)
  wac: number (Weighted Average Cost)
  status: string (In Stock, Low Stock, Out of Stock)
  reorderLevel: number
  createdAt: timestamp
  updatedAt: timestamp
}
```

### 4. **Inventory (Stock by Location)**
```
inventory: {
  id: string
  productId: string
  locationId: string
  quantity: number
  lastUpdated: timestamp
}
```

### 5. **Purchases**
```
purchases: {
  id: string
  productId: string
  locationId: string (where it was received)
  quantity: number
  unitCost: number
  totalCost: number
  supplier: string
  purchaseDate: date
  referenceNumber: string
  notes: string
  createdBy: string
  createdAt: timestamp
}
```

### 6. **Transfers**
```
transfers: {
  id: string
  productId: string
  fromLocationId: string
  toLocationId: string
  quantity: number
  status: string (Pending, In Transit, Completed, Rejected)
  requestedBy: string
  approvedBy: string
  requestDate: timestamp
  completedDate: timestamp
  notes: string
}
```

### 7. **Sales**
```
sales: {
  id: string
  productId: string
  locationId: string (where sold from)
  quantity: number
  unitPrice: number
  totalPrice: number
  customerName: string
  saleDate: date
  invoiceNumber: string (from Zoho)
  zohoInvoiceId: string (optional)
  createdBy: string
  createdAt: timestamp
}
```

### 8. **Dispensing (Bulk → Containers)**
```
dispensing: {
  id: string
  bulkProductId: string
  containerProductId: string
  bulkQuantityUsed: number (KG)
  containersProduced: number (pieces)
  productionDate: date
  locationId: string
  batchNumber: string
  createdBy: string
  createdAt: timestamp
}
```

### 9. **Audit Log**
```
auditLog: {
  id: string
  productId: string
  locationId: string
  systemQuantity: number
  actualQuantity: number
  variance: number
  varianceType: string (Missing, Surplus, Accurate)
  auditDate: date
  auditedBy: string
  remarks: string
  createdAt: timestamp
}
```

### 10. **Stock Adjustments**
```
adjustments: {
  id: string
  productId: string
  locationId: string
  quantityBefore: number
  quantityAfter: number
  adjustmentQuantity: number
  reason: string (Damaged, Expired, Found, Audit Correction)
  notes: string
  createdBy: string
  createdAt: timestamp
}
```

### 11. **Users (Enhanced)**
```
users: {
  id: string
  email: string
  name: string
  role: string (Admin, Warehouse Manager, Store Manager, Lab Manager, Sales)
  locationAccess: string[] (array of location IDs)
  permissions: object
  isActive: boolean
  createdAt: timestamp
}
```

---

## 🔄 Key Workflows

### 1. Purchase Flow
```
1. Admin/Manager creates purchase
2. Product received at location (Warehouse)
3. Stock quantity increases
4. WAC recalculated
5. Purchase logged in history
```

### 2. Transfer Flow
```
1. User requests transfer (e.g., Warehouse → Store)
2. Admin/Manager approves
3. Source location stock decreases
4. Destination location stock increases
5. Transfer logged with timestamp
```

### 3. Sales Flow
```
1. Sale recorded at location (Store/Lab/Lekki)
2. Stock decreases at that location
3. Sale logged with customer info
4. Daily/monthly reports updated
```

### 4. Dispensing Flow
```
1. Select bulk product (e.g., "Creed Aventus" 1KG)
2. Select container size (e.g., "100ML Bottle")
3. Enter quantity of containers to fill
4. System calculates bulk oil needed
5. Bulk stock decreases (KG)
6. Container stock increases (pieces)
7. Production logged
```

### 5. Audit Flow
```
1. Conduct physical count
2. Enter actual quantities
3. System compares with recorded quantities
4. Calculates variance
5. Generates audit report
6. Option to adjust stock based on findings
```

---

## 🎨 User Interface Structure

### Main Navigation
```
📊 Dashboard
  ├─ Overview (all locations)
  ├─ Stock alerts
  ├─ Recent activities
  └─ Quick stats

📦 Inventory
  ├─ All Products (filterable by category/location)
  ├─ Add Product
  ├─ Stock Levels (matrix view)
  └─ Reorder List

🏢 Locations
  ├─ Warehouse
  ├─ Store
  ├─ Lab
  └─ Lekki

🛒 Purchases
  ├─ New Purchase
  ├─ Purchase History
  └─ Suppliers

🔄 Transfers
  ├─ New Transfer
  ├─ Pending Approvals
  ├─ Transfer History
  └─ In Transit

💰 Sales
  ├─ Record Sale
  ├─ Daily Sales
  ├─ Sales History
  └─ Revenue Reports

🔬 Dispensing
  ├─ New Production
  ├─ Production History
  └─ Batch Tracking

📋 Audit
  ├─ Start Audit
  ├─ Audit History
  ├─ Variance Reports
  └─ Adjustments

📊 Reports
  ├─ Stock Report (by location/category)
  ├─ Sales Report (daily/monthly)
  ├─ Purchase Report
  ├─ Transfer Report
  ├─ Valuation Report (WAC)
  ├─ Variance Report
  └─ Export to Excel

🔗 Zoho Integration
  ├─ Configuration
  ├─ Invoice Sync
  └─ Sync History

⚙️ Settings
  ├─ Users & Roles
  ├─ Locations
  ├─ Categories
  ├─ Units
  └─ System Settings
```

---

## 🎯 Key Features

### 1. Multi-Location Stock View
- Matrix view: Products vs. Locations
- Color-coded stock levels (Green, Yellow, Red)
- Real-time updates
- Quick transfer actions

### 2. Smart Search & Filters
- Search by product name
- Filter by category, location, status
- Sort by stock level, value, date
- Saved filter presets

### 3. Stock Alerts
- Low stock warnings
- Out of stock alerts
- Reorder suggestions
- Expiry alerts (if applicable)

### 4. Advanced Reporting
- Daily sales by product
- Monthly sales trends
- Stock movement analysis
- Variance analysis
- Profit margins
- Export to Excel/PDF

### 5. Role-Based Access Control
- **Admin**: Full access
- **Warehouse Manager**: Purchases, transfers (from warehouse)
- **Store Manager**: Sales, transfers (from store)
- **Lab Manager**: Production, transfers (from lab)
- **Sales**: Record sales only

### 6. Audit Trail
- All transactions logged
- User attribution
- Timestamp tracking
- Change history
- Variance tracking

### 7. Mobile Responsive
- Works on phone, tablet, desktop
- Quick actions from mobile
- Barcode scanning (future)
- Offline mode (future)

---

## 🔐 Security Features

1. **Authentication**
   - Email/password login
   - Session management
   - Auto-logout

2. **Authorization**
   - Role-based permissions
   - Location-based access
   - Action-level permissions

3. **Data Protection**
   - Encrypted storage
   - Audit logging
   - Backup system

---

## 📈 Performance Optimizations

1. **Caching**
   - Frequently accessed data cached
   - Smart cache invalidation
   - Fast page loads

2. **Lazy Loading**
   - Load data as needed
   - Pagination for large lists
   - Infinite scroll

3. **Database Optimization**
   - Indexed queries
   - Efficient data structure
   - Minimal redundancy

---

## 🚀 Deployment Architecture

```
Frontend (React + Tailwind)
    ↓
Supabase Edge Functions (Hono Server)
    ↓
Supabase Database (PostgreSQL)
    ↓
Supabase Storage (Files/Images)
```

---

## 📊 Data Migration Plan

### From Current Spreadsheet:
1. Export all products with current stock
2. Import to new system
3. Set opening balances by location
4. Verify totals match
5. Run parallel for 1 week
6. Full cutover

---

## 🎯 Success Metrics

1. **Reduced Manual Work**
   - No daily spreadsheet updates
   - Auto-calculated totals
   - Auto-generated reports

2. **Improved Accuracy**
   - Real-time stock levels
   - Automatic variance detection
   - Audit trail

3. **Better Decision Making**
   - Stock alerts
   - Trend analysis
   - Profit visibility

4. **Time Savings**
   - 80% reduction in data entry
   - Instant reports
   - Quick searches

---

## 🗓️ Development Timeline

**Phase 1: Core System (Week 1-2)**
- Database setup
- Product & location management
- Basic inventory tracking

**Phase 2: Workflows (Week 2-3)**
- Purchases
- Transfers
- Sales
- Dispensing

**Phase 3: Reporting & Audit (Week 3-4)**
- Reports
- Audit system
- Variance tracking

**Phase 4: Integration & Polish (Week 4)**
- Zoho integration
- User roles
- Testing
- Deployment

---

## ✅ Ready to Build!

This architecture provides:
- ✅ All spreadsheet features
- ✅ Simplified workflows
- ✅ Better data accuracy
- ✅ Real-time visibility
- ✅ Mobile access
- ✅ Team collaboration
- ✅ Professional reporting

Let's start building! 🚀
