// API utility functions for inventory management
import { projectId, publicAnonKey } from '../supabase/info'

const BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/api`

// Get auth token from local storage or context
function getAuthToken(): string {
  // This will be replaced with actual auth context
  return publicAnonKey
}

// Generic API call function
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: string }> {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`,
        ...options.headers,
      },
    })

    // Check if response is JSON
    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      // Backend not available - use localStorage fallback (silent mode)
      return handleLocalStorageFallback<T>(endpoint, options)
    }

    const result = await response.json()
    return result
  } catch (error) {
    // Try localStorage fallback (silent mode - this is expected in local testing)
    return handleLocalStorageFallback<T>(endpoint, options)
  }
}

// Handle localStorage fallback for testing mode
function handleLocalStorageFallback<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: string }> {
  // Silent localStorage mode - this is expected in local testing
  
  try {
    // Products endpoints
    if (endpoint === '/products' && options.method !== 'POST') {
      const products = JSON.parse(localStorage.getItem('inventory_products') || '[]')
      return Promise.resolve({ success: true, data: products as T })
    }
    
    // Recent customers
    if (endpoint.startsWith('/sales/customers/recent')) {
      const sales = JSON.parse(localStorage.getItem('inventory_sales') || '[]')
      const customers = new Map<string, { name: string; count: number; lastSale: string }>()
      
      sales.forEach((sale: any) => {
        if (sale.customerName) {
          const existing = customers.get(sale.customerName)
          if (existing) {
            existing.count++
            if (new Date(sale.date) > new Date(existing.lastSale)) {
              existing.lastSale = sale.date
            }
          } else {
            customers.set(sale.customerName, {
              name: sale.customerName,
              count: 1,
              lastSale: sale.date
            })
          }
        }
      })
      
      const recentCustomers = Array.from(customers.values())
        .sort((a, b) => new Date(b.lastSale).getTime() - new Date(a.lastSale).getTime())
        .slice(0, 20)
        .map(c => c.name)
      
      return Promise.resolve({ success: true, data: recentCustomers as T })
    }
    
    // Locations endpoints
    if (endpoint === '/locations') {
      const locations = [
        { id: 'warehouse', name: 'Warehouse', code: 'WH' },
        { id: 'store', name: 'Store', code: 'ST' },
        { id: 'lab', name: 'Lab', code: 'LAB' },
        { id: 'lekki', name: 'Lekki', code: 'LEK' }
      ]
      return Promise.resolve({ success: true, data: locations as T })
    }
    
    // Categories endpoints
    if (endpoint === '/categories') {
      const categories = [
        { id: 'niche', name: 'Niche Perfumes' },
        { id: 'designer', name: 'Designer Perfumes' },
        { id: 'diffusers', name: 'Diffusers' },
        { id: 'bottles', name: 'Bottles & Packaging' },
        { id: 'accessories', name: 'Accessories' },
        { id: 'raw', name: 'Raw Materials' }
      ]
      return Promise.resolve({ success: true, data: categories as T })
    }
    
    // Default fallback
    return Promise.resolve({ 
      success: false, 
      error: 'Backend not deployed. This feature requires Supabase Edge Function deployment.' 
    })
  } catch (error) {
    console.error(`LocalStorage fallback error for ${endpoint}:`, error)
    return Promise.resolve({ success: false, error: String(error) })
  }
}

// ============================================================================
// LOCATIONS API
// ============================================================================

export async function getLocations() {
  return apiCall('/locations')
}

export async function getLocation(id: string) {
  return apiCall(`/locations/${id}`)
}

export async function createLocation(data: {
  name: string
  code: string
  description?: string
}) {
  return apiCall('/locations', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateLocation(
  id: string,
  data: {
    name?: string
    code?: string
    description?: string
    is_active?: boolean
  }
) {
  return apiCall(`/locations/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

// ============================================================================
// CATEGORIES API
// ============================================================================

export async function getCategories() {
  return apiCall('/categories')
}

// ============================================================================
// PRODUCTS API
// ============================================================================

export async function getProducts(filters?: {
  category_id?: string
  status?: string
  search?: string
}) {
  const params = new URLSearchParams()
  if (filters?.category_id) params.append('category_id', filters.category_id)
  if (filters?.status) params.append('status', filters.status)
  if (filters?.search) params.append('search', filters.search)

  const query = params.toString() ? `?${params.toString()}` : ''
  return apiCall(`/products${query}`)
}

export async function getProduct(id: string) {
  return apiCall(`/products/${id}`)
}

export async function createProduct(data: {
  name: string
  categoryId: string
  gender?: string
  unit: 'KG' | 'PIECES'
  wac?: number
  reorderLevel?: number
  notes?: string
}) {
  return apiCall('/products', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateProduct(
  id: string,
  data: {
    name?: string
    categoryId?: string
    gender?: string
    unit?: 'KG' | 'PIECES'
    wac?: number
    reorderLevel?: number
    notes?: string
    isActive?: boolean
  }
) {
  return apiCall(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function deleteProduct(id: string) {
  return apiCall(`/products/${id}`, {
    method: 'DELETE',
  })
}

// ============================================================================
// INVENTORY API
// ============================================================================

export async function getProductInventory(productId: string) {
  return apiCall(`/inventory/product/${productId}`)
}

export async function getLocationInventory(locationId: string) {
  return apiCall(`/inventory/location/${locationId}`)
}

// ============================================================================
// DASHBOARD API
// ============================================================================

export async function getDashboardStats() {
  return apiCall('/dashboard/stats')
}

export async function getRecentActivity(limit: number = 20) {
  return apiCall(`/dashboard/activity?limit=${limit}`)
}

export async function getStockAlerts() {
  return apiCall('/dashboard/alerts')
}

// ============================================================================
// PURCHASES API
// ============================================================================

export async function getPurchases(filters?: {
  location_id?: string
  product_id?: string
  start_date?: string
  end_date?: string
  limit?: number
  offset?: number
}) {
  const params = new URLSearchParams()
  if (filters?.location_id) params.append('location_id', filters.location_id)
  if (filters?.product_id) params.append('product_id', filters.product_id)
  if (filters?.start_date) params.append('start_date', filters.start_date)
  if (filters?.end_date) params.append('end_date', filters.end_date)
  if (filters?.limit) params.append('limit', filters.limit.toString())
  if (filters?.offset) params.append('offset', filters.offset.toString())

  const query = params.toString() ? `?${params.toString()}` : ''
  return apiCall(`/purchases${query}`)
}

export async function getPurchase(id: string) {
  return apiCall(`/purchases/${id}`)
}

export async function createPurchase(data: {
  productId: string
  locationId: string
  quantity: number
  unitCost: number
  supplier?: string
  purchaseDate?: string
  referenceNumber?: string
  notes?: string
}) {
  return apiCall('/purchases', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updatePurchase(
  id: string,
  data: {
    notes?: string
    referenceNumber?: string
  }
) {
  return apiCall(`/purchases/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function deletePurchase(id: string) {
  return apiCall(`/purchases/${id}`, {
    method: 'DELETE',
  })
}

export async function getPurchaseStats(filters?: {
  start_date?: string
  end_date?: string
  location_id?: string
}) {
  const params = new URLSearchParams()
  if (filters?.start_date) params.append('start_date', filters.start_date)
  if (filters?.end_date) params.append('end_date', filters.end_date)
  if (filters?.location_id) params.append('location_id', filters.location_id)

  const query = params.toString() ? `?${params.toString()}` : ''
  return apiCall(`/purchases/stats/summary${query}`)
}

export async function getRecentSuppliers(limit: number = 20) {
  return apiCall(`/purchases/suppliers/recent?limit=${limit}`)
}

// ============================================================================
// TRANSFERS API
// ============================================================================

export async function getTransfers(filters?: {
  status?: string
  from_location_id?: string
  to_location_id?: string
  product_id?: string
  start_date?: string
  end_date?: string
  limit?: number
  offset?: number
}) {
  const params = new URLSearchParams()
  if (filters?.status) params.append('status', filters.status)
  if (filters?.from_location_id) params.append('from_location_id', filters.from_location_id)
  if (filters?.to_location_id) params.append('to_location_id', filters.to_location_id)
  if (filters?.product_id) params.append('product_id', filters.product_id)
  if (filters?.start_date) params.append('start_date', filters.start_date)
  if (filters?.end_date) params.append('end_date', filters.end_date)
  if (filters?.limit) params.append('limit', filters.limit.toString())
  if (filters?.offset) params.append('offset', filters.offset.toString())

  const query = params.toString() ? `?${params.toString()}` : ''
  return apiCall(`/transfers${query}`)
}

export async function getTransfer(id: string) {
  return apiCall(`/transfers/${id}`)
}

export async function createTransfer(data: {
  productId: string
  fromLocationId: string
  toLocationId: string
  quantity: number
  notes?: string
}) {
  return apiCall('/transfers', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function approveTransfer(id: string) {
  return apiCall(`/transfers/${id}/approve`, {
    method: 'POST',
  })
}

export async function completeTransfer(id: string) {
  return apiCall(`/transfers/${id}/complete`, {
    method: 'POST',
  })
}

export async function rejectTransfer(id: string, reason?: string) {
  return apiCall(`/transfers/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  })
}

export async function cancelTransfer(id: string, reason?: string) {
  return apiCall(`/transfers/${id}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  })
}

export async function getTransferStats(filters?: {
  start_date?: string
  end_date?: string
}) {
  const params = new URLSearchParams()
  if (filters?.start_date) params.append('start_date', filters.start_date)
  if (filters?.end_date) params.append('end_date', filters.end_date)

  const query = params.toString() ? `?${params.toString()}` : ''
  return apiCall(`/transfers/stats/summary${query}`)
}

// ============================================================================
// SALES API
// ============================================================================

export async function getSales(filters?: {
  location_id?: string
  customer_id?: string
  payment_status?: string
  start_date?: string
  end_date?: string
  limit?: number
  offset?: number
}) {
  const params = new URLSearchParams()
  if (filters?.location_id) params.append('location_id', filters.location_id)
  if (filters?.customer_id) params.append('customer_id', filters.customer_id)
  if (filters?.payment_status) params.append('payment_status', filters.payment_status)
  if (filters?.start_date) params.append('start_date', filters.start_date)
  if (filters?.end_date) params.append('end_date', filters.end_date)
  if (filters?.limit) params.append('limit', filters.limit.toString())
  if (filters?.offset) params.append('offset', filters.offset.toString())

  const query = params.toString() ? `?${params.toString()}` : ''
  return apiCall(`/sales${query}`)
}

export async function getSale(id: string) {
  return apiCall(`/sales/${id}`)
}

export async function createSale(data: {
  locationId: string
  customerName: string
  customerEmail?: string
  customerPhone?: string
  customerId?: string
  saleDate?: string
  paymentStatus?: string
  paymentMethod?: string
  zohoInvoiceId?: string
  notes?: string
  items: Array<{
    productId: string
    quantity: number
    unitPrice: number
    discount?: number
  }>
}) {
  return apiCall('/sales', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateSale(
  id: string,
  data: {
    paymentStatus?: string
    paymentMethod?: string
    zohoInvoiceId?: string
    notes?: string
  }
) {
  return apiCall(`/sales/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function deleteSale(id: string) {
  return apiCall(`/sales/${id}`, {
    method: 'DELETE',
  })
}

export async function getSalesStats(filters?: {
  start_date?: string
  end_date?: string
  location_id?: string
}) {
  const params = new URLSearchParams()
  if (filters?.start_date) params.append('start_date', filters.start_date)
  if (filters?.end_date) params.append('end_date', filters.end_date)
  if (filters?.location_id) params.append('location_id', filters.location_id)

  const query = params.toString() ? `?${params.toString()}` : ''
  return apiCall(`/sales/stats/summary${query}`)
}

export async function getTopCustomers(limit: number = 10) {
  return apiCall(`/sales/customers/top?limit=${limit}`)
}

export async function getRecentCustomers(limit: number = 20) {
  return apiCall(`/sales/customers/recent?limit=${limit}`)
}

// ============================================================================
// DISPENSING API
// ============================================================================

export async function getDispensing(filters?: {
  location_id?: string
  bulk_product_id?: string
  bottle_product_id?: string
  start_date?: string
  end_date?: string
  limit?: number
  offset?: number
}) {
  const params = new URLSearchParams()
  if (filters?.location_id) params.append('location_id', filters.location_id)
  if (filters?.bulk_product_id) params.append('bulk_product_id', filters.bulk_product_id)
  if (filters?.bottle_product_id) params.append('bottle_product_id', filters.bottle_product_id)
  if (filters?.start_date) params.append('start_date', filters.start_date)
  if (filters?.end_date) params.append('end_date', filters.end_date)
  if (filters?.limit) params.append('limit', filters.limit.toString())
  if (filters?.offset) params.append('offset', filters.offset.toString())

  const query = params.toString() ? `?${params.toString()}` : ''
  return apiCall(`/dispensing${query}`)
}

export async function getDispensingRecord(id: string) {
  return apiCall(`/dispensing/${id}`)
}

export async function createDispensing(data: {
  locationId: string
  bulkProductId: string
  bottleProductId: string
  bulkQuantityUsed: number
  bottlesProduced: number
  fillSizeML?: number
  wastage?: number
  dispenseDate?: string
  batchNumber?: string
  notes?: string
}) {
  return apiCall('/dispensing', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateDispensing(
  id: string,
  data: {
    batchNumber?: string
    notes?: string
  }
) {
  return apiCall(`/dispensing/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function getDispensingStats(filters?: {
  start_date?: string
  end_date?: string
  location_id?: string
}) {
  const params = new URLSearchParams()
  if (filters?.start_date) params.append('start_date', filters.start_date)
  if (filters?.end_date) params.append('end_date', filters.end_date)
  if (filters?.location_id) params.append('location_id', filters.location_id)

  const query = params.toString() ? `?${params.toString()}` : ''
  return apiCall(`/dispensing/stats/summary${query}`)
}

// ============================================================================
// ADJUSTMENTS API
// ============================================================================

export async function getAdjustments(filters?: {
  location_id?: string
  product_id?: string
  adjustment_type?: string
  start_date?: string
  end_date?: string
  limit?: number
  offset?: number
}) {
  const params = new URLSearchParams()
  if (filters?.location_id) params.append('location_id', filters.location_id)
  if (filters?.product_id) params.append('product_id', filters.product_id)
  if (filters?.adjustment_type) params.append('adjustment_type', filters.adjustment_type)
  if (filters?.start_date) params.append('start_date', filters.start_date)
  if (filters?.end_date) params.append('end_date', filters.end_date)
  if (filters?.limit) params.append('limit', filters.limit.toString())
  if (filters?.offset) params.append('offset', filters.offset.toString())

  const query = params.toString() ? `?${params.toString()}` : ''
  return apiCall(`/adjustments${query}`)
}

export async function getAdjustment(id: string) {
  return apiCall(`/adjustments/${id}`)
}

export async function createAdjustment(data: {
  locationId: string
  productId: string
  adjustmentType: 'Stock Count' | 'Damage' | 'Wastage' | 'Return' | 'Correction' | 'Other'
  quantityAfter?: number
  quantityChange?: number
  reason: string
  adjustmentDate?: string
  referenceNumber?: string
  notes?: string
}) {
  return apiCall('/adjustments', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateAdjustment(
  id: string,
  data: {
    notes?: string
    referenceNumber?: string
  }
) {
  return apiCall(`/adjustments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function getAdjustmentStats(filters?: {
  start_date?: string
  end_date?: string
  location_id?: string
}) {
  const params = new URLSearchParams()
  if (filters?.start_date) params.append('start_date', filters.start_date)
  if (filters?.end_date) params.append('end_date', filters.end_date)
  if (filters?.location_id) params.append('location_id', filters.location_id)

  const query = params.toString() ? `?${params.toString()}` : ''
  return apiCall(`/adjustments/stats/summary${query}`)
}

export async function getCommonReasons(limit: number = 10) {
  return apiCall(`/adjustments/reasons/common?limit=${limit}`)
}

// ============================================================================
// Type Definitions
// ============================================================================

export interface Location {
  id: string
  name: string
  code: string
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  code: string
  unit: 'KG' | 'PIECES'
  is_active: boolean
}

export interface Product {
  id: string
  name: string
  categoryName: string
  gender: string
  unit: 'KG' | 'PIECES'
  wac: number
  status: string
  reorderLevel: number
  totalStock: number
  totalValue: number
  locations: {
    warehouse: number
    store: number
    lab: number
    lekki: number
  }
}

export interface DashboardStats {
  totalProducts: number
  totalValue: number
  lowStockCount: number
  outOfStockCount: number
  todaySales: number
  todaySalesValue: number
  pendingTransfers: number
  locations: {
    [key: string]: {
      products: number
      value: number
    }
  }
}

export interface StockAlert {
  id: string
  productName: string
  currentStock: number
  reorderLevel: number
  status: 'low' | 'out'
  locations: {
    warehouse: number
    store: number
    lab: number
    lekki: number
  }
}

export interface Activity {
  id: string
  user_email: string
  action: string
  entity_type: string
  entity_id: string
  description: string
  metadata: any
  created_at: string
}

export interface Purchase {
  id: string
  productId: string
  locationId: string
  quantity: number
  unitCost: number
  supplier?: string
  purchaseDate?: string
  referenceNumber?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface PurchaseStats {
  totalPurchases: number
  totalValue: number
  averageUnitCost: number
  locations: {
    [key: string]: {
      products: number
      value: number
    }
  }
}

export interface RecentSupplier {
  id: string
  name: string
  lastPurchaseDate: string
  totalPurchases: number
  totalValue: number
}

export interface Transfer {
  id: string
  productId: string
  fromLocationId: string
  toLocationId: string
  quantity: number
  status: 'pending' | 'approved' | 'completed' | 'rejected' | 'cancelled'
  notes?: string
  created_at: string
  updated_at: string
}

export interface TransferStats {
  totalTransfers: number
  totalValue: number
  averageQuantity: number
  locations: {
    [key: string]: {
      products: number
      value: number
    }
  }
}

export interface Sale {
  id: string
  locationId: string
  customerName: string
  customerEmail?: string
  customerPhone?: string
  customerId?: string
  saleDate?: string
  paymentStatus?: string
  paymentMethod?: string
  zohoInvoiceId?: string
  notes?: string
  items: Array<{
    productId: string
    quantity: number
    unitPrice: number
    discount?: number
  }>
  totalAmount: number
  totalDiscount: number
  created_at: string
  updated_at: string
}

export interface SaleStats {
  totalSales: number
  totalValue: number
  averageUnitPrice: number
  locations: {
    [key: string]: {
      products: number
      value: number
    }
  }
}

export interface TopCustomer {
  id: string
  name: string
  totalSales: number
  totalValue: number
}

export interface RecentCustomer {
  id: string
  name: string
  lastSaleDate: string
  totalSales: number
  totalValue: number
}

export interface Dispensing {
  id: string
  locationId: string
  bulkProductId: string
  bottleProductId: string
  bulkQuantityUsed: number
  bottlesProduced: number
  fillSizeML?: number
  wastage?: number
  dispenseDate?: string
  batchNumber?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface DispensingStats {
  totalDispensing: number
  totalValue: number
  averageQuantity: number
  locations: {
    [key: string]: {
      products: number
      value: number
    }
  }
}

export interface Adjustment {
  id: string
  locationId: string
  productId: string
  adjustmentType: 'Stock Count' | 'Damage' | 'Wastage' | 'Return' | 'Correction' | 'Other'
  quantityAfter?: number
  quantityChange?: number
  reason: string
  adjustmentDate?: string
  referenceNumber?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface AdjustmentStats {
  totalAdjustments: number
  totalValue: number
  averageQuantity: number
  locations: {
    [key: string]: {
      products: number
      value: number
    }
  }
}

export interface CommonReason {
  reason: string
  count: number
}