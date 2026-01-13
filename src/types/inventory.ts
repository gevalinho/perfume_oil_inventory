// Core Types for Perfume Inventory Management System

export type UnitType = 'KG' | 'PIECES';

export type Gender = 'Male' | 'Female' | 'Unisex' | 'Diffuser' | 'Candle' | 'Room Spray' | 'Single Note';

export type StockStatus = 'High in Stock' | 'In Stock' | 'Low in Stock' | 'Out of Stock' | 'Unavailable';

export type TransferStatus = 'Pending' | 'In Transit' | 'Completed' | 'Rejected';

export type AdjustmentReason = 'Damaged' | 'Expired' | 'Found' | 'Audit Correction' | 'Other';

export type VarianceType = 'Missing' | 'Surplus' | 'Accurate';

export type UserRole = 'Admin' | 'Warehouse Manager' | 'Store Manager' | 'Lab Manager' | 'Sales';

// Location
export interface Location {
  id: string;
  name: string;
  code: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

// Category
export interface Category {
  id: string;
  name: string;
  code: string;
  unit: UnitType;
  isActive: boolean;
}

// Product
export interface Product {
  id: string;
  name: string;
  categoryId: string;
  categoryName?: string;
  gender: Gender;
  unit: UnitType;
  wac: number; // Weighted Average Cost
  status: StockStatus;
  reorderLevel: number;
  createdAt: string;
  updatedAt: string;
}

// Inventory (Stock at a specific location)
export interface Inventory {
  id: string;
  productId: string;
  productName?: string;
  locationId: string;
  locationName?: string;
  quantity: number;
  lastUpdated: string;
}

// Purchase
export interface Purchase {
  id: string;
  productId: string;
  productName?: string;
  locationId: string;
  locationName?: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  supplier: string;
  purchaseDate: string;
  referenceNumber: string;
  notes: string;
  createdBy: string;
  createdAt: string;
}

// Transfer
export interface Transfer {
  id: string;
  productId: string;
  productName?: string;
  fromLocationId: string;
  fromLocationName?: string;
  toLocationId: string;
  toLocationName?: string;
  quantity: number;
  status: TransferStatus;
  requestedBy: string;
  approvedBy?: string;
  requestDate: string;
  completedDate?: string;
  notes: string;
}

// Sale
export interface Sale {
  id: string;
  productId: string;
  productName?: string;
  locationId: string;
  locationName?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customerName: string;
  saleDate: string;
  invoiceNumber?: string;
  zohoInvoiceId?: string;
  createdBy: string;
  createdAt: string;
}

// Dispensing (Bulk to Container)
export interface Dispensing {
  id: string;
  bulkProductId: string;
  bulkProductName?: string;
  containerProductId: string;
  containerProductName?: string;
  bulkQuantityUsed: number;
  containersProduced: number;
  productionDate: string;
  locationId: string;
  locationName?: string;
  batchNumber: string;
  createdBy: string;
  createdAt: string;
}

// Audit
export interface Audit {
  id: string;
  productId: string;
  productName?: string;
  locationId: string;
  locationName?: string;
  systemQuantity: number;
  actualQuantity: number;
  variance: number;
  varianceType: VarianceType;
  auditDate: string;
  auditedBy: string;
  remarks: string;
  createdAt: string;
}

// Stock Adjustment
export interface Adjustment {
  id: string;
  productId: string;
  productName?: string;
  locationId: string;
  locationName?: string;
  quantityBefore: number;
  quantityAfter: number;
  adjustmentQuantity: number;
  reason: AdjustmentReason;
  notes: string;
  createdBy: string;
  createdAt: string;
}

// User (Enhanced)
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  locationAccess: string[]; // Array of location IDs
  permissions: {
    canPurchase: boolean;
    canTransfer: boolean;
    canSell: boolean;
    canDispense: boolean;
    canAudit: boolean;
    canAdjust: boolean;
    canManageUsers: boolean;
    canViewReports: boolean;
  };
  isActive: boolean;
  createdAt: string;
}

// Stock Summary (for Dashboard)
export interface StockSummary {
  productId: string;
  productName: string;
  categoryName: string;
  unit: UnitType;
  totalQuantity: number;
  totalValue: number;
  locations: {
    [locationId: string]: number;
  };
  status: StockStatus;
}

// Dashboard Stats
export interface DashboardStats {
  totalProducts: number;
  totalValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  todaySales: number;
  todaySalesValue: number;
  pendingTransfers: number;
  locations: {
    [locationName: string]: {
      products: number;
      value: number;
    };
  };
}

// Report Filters
export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  locationId?: string;
  categoryId?: string;
  productId?: string;
}

// Stock Movement (for reports)
export interface StockMovement {
  date: string;
  productId: string;
  productName: string;
  locationId: string;
  locationName: string;
  type: 'Purchase' | 'Transfer In' | 'Transfer Out' | 'Sale' | 'Dispensing' | 'Adjustment';
  quantityBefore: number;
  quantityChange: number;
  quantityAfter: number;
  reference: string;
  user: string;
}
