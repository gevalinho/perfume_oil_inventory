/**
 * Supabase Schema Setup for Perfume Inventory System
 * This file defines the database structure for multi-user real-time sync
 * 
 * IMPORTANT: This schema uses the existing KV store table for now.
 * In production, you would create dedicated tables in Supabase UI.
 * 
 * For now, we'll use a structured KV approach:
 * - Key format: "collection:id" (e.g., "products:abc123")
 * - Value: JSON stringified data
 * - Collections: products, purchases, sales, transfers, dispensing, audits, users
 */

export interface Product {
  id: string
  name: string
  sku?: string
  barcode?: string
  category: string
  categoryName?: string
  unit: 'KG' | 'PIECES'
  locations: {
    warehouse?: number
    store?: number
    lab?: number
    lekki?: number
  }
  totalStock: number
  wac: number
  totalValue: number
  reorderLevel?: number
  status: string
  createdAt: string
  updatedAt: string
  createdBy: string
}

export interface Purchase {
  id: string
  productId: string
  productName: string
  productUnit: string
  locationId: string
  locationName: string
  quantity: number
  unitCost: number
  totalCost: number
  supplier?: string
  purchaseDate: string
  referenceNumber?: string
  notes?: string
  createdAt: string
  createdBy: string
}

export interface Sale {
  id: string
  productId: string
  productName: string
  productUnit: string
  locationId: string
  locationName: string
  quantity: number
  unitPrice: number
  totalPrice: number
  customer?: string
  saleDate: string
  referenceNumber?: string
  notes?: string
  createdAt: string
  createdBy: string
}

export interface Transfer {
  id: string
  productId: string
  productName: string
  productUnit: string
  fromLocationId: string
  fromLocationName: string
  toLocationId: string
  toLocationName: string
  quantity: number
  transferDate: string
  referenceNumber?: string
  notes?: string
  createdAt: string
  createdBy: string
}

export interface Dispensing {
  id: string
  productId: string
  productName: string
  productUnit: string
  locationId: string
  locationName: string
  quantity: number
  purpose: string
  dispensedDate: string
  notes?: string
  createdAt: string
  createdBy: string
}

export interface Audit {
  id: string
  locationId: string
  locationName: string
  auditDate: string
  status: 'in_progress' | 'completed'
  items: AuditItem[]
  totalVariance: number
  notes?: string
  createdAt: string
  createdBy: string
  completedAt?: string
}

export interface AuditItem {
  productId: string
  productName: string
  productUnit: string
  systemCount: number
  physicalCount: number
  variance: number
  notes?: string
}

export interface User {
  id: string
  email: string
  name: string
  role: 'admin' | 'manager' | 'staff' | 'viewer'
  permissions: {
    viewDashboard: boolean
    manageProducts: boolean
    recordPurchases: boolean
    recordSales: boolean
    recordTransfers: boolean
    recordDispensing: boolean
    performAudits: boolean
    viewReports: boolean
    manageBackup: boolean
    viewAlerts: boolean
    scanBarcodes: boolean
    manageUsers: boolean
  }
  createdAt: string
  lastLogin?: string
}

// Collection names
export const COLLECTIONS = {
  PRODUCTS: 'products',
  PURCHASES: 'purchases',
  SALES: 'sales',
  TRANSFERS: 'transfers',
  DISPENSING: 'dispensing',
  AUDITS: 'audits',
  USERS: 'users',
  METADATA: 'metadata'
} as const

// Helper to create KV key
export function makeKey(collection: string, id: string): string {
  return `${collection}:${id}`
}

// Helper to create prefix for getByPrefix
export function makePrefix(collection: string): string {
  return `${collection}:`
}

// Metadata keys for sync tracking
export const METADATA_KEYS = {
  LAST_SYNC: 'metadata:last_sync',
  VERSION: 'metadata:version'
}
