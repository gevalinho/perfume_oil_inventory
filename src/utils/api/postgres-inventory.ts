/**
 * Postgres-based Inventory API
 * High-performance relational database queries with real-time subscriptions
 */

import { supabase } from '../supabase/client'
import type { Database } from '../supabase/client'

type Product = Database['public']['Views']['products_with_inventory']['Row']
type Purchase = Database['public']['Views']['purchases_detailed']['Row']
type Sale = Database['public']['Views']['sales_detailed']['Row']
type Transfer = Database['public']['Views']['transfers_detailed']['Row']
type Location = Database['public']['Tables']['locations']['Row']
type Category = Database['public']['Tables']['categories']['Row']

// ============================================================================
// PRODUCTS API
// ============================================================================

export async function getProducts(filters?: {
  search?: string
  categoryId?: string
  status?: string
}) {
  try {
    let query = supabase
      .from('products_with_inventory')
      .select('*')
      .order('name', { ascending: true })

    // Apply filters
    if (filters?.search) {
      query = query.ilike('name', `%${filters.search}%`)
    }

    if (filters?.categoryId && filters.categoryId !== 'all') {
      query = query.eq('category_id', filters.categoryId)
    }

    if (filters?.status && filters.status !== 'all') {
      query = query.eq('status', filters.status)
    }

    const { data, error } = await query

    if (error) throw error

    console.log(`✅ Fetched ${data?.length || 0} products from Postgres`)
    return { success: true, data: data || [] }
  } catch (error) {
    console.error('❌ Error fetching products:', error)
    return { success: false, error: String(error), data: [] }
  }
}

export async function createProduct(product: {
  name: string
  sku?: string
  barcode?: string
  categoryId?: string
  unit: 'KG' | 'PIECES'
  wac?: number
  reorderLevel?: number
  gender?: string
  createdBy?: string
}) {
  try {
    const { data, error } = await supabase
      .from('products')
      .insert({
        name: product.name,
        sku: product.sku || null,
        barcode: product.barcode || null,
        category_id: product.categoryId || null,
        unit: product.unit,
        wac: product.wac || 0,
        reorder_level: product.reorderLevel || 0,
        gender: product.gender || null,
        created_by: product.createdBy || null,
        is_active: true
      })
      .select()
      .single()

    if (error) throw error

    console.log('✅ Product created:', data.id)
    return { success: true, data }
  } catch (error) {
    console.error('❌ Error creating product:', error)
    return { success: false, error: String(error) }
  }
}

export async function updateProduct(id: string, updates: Partial<{
  name: string
  sku: string
  barcode: string
  categoryId: string
  unit: 'KG' | 'PIECES'
  wac: number
  reorderLevel: number
  gender: string
}>) {
  try {
    const { data, error } = await supabase
      .from('products')
      .update({
        name: updates.name,
        sku: updates.sku,
        barcode: updates.barcode,
        category_id: updates.categoryId,
        unit: updates.unit,
        wac: updates.wac,
        reorder_level: updates.reorderLevel,
        gender: updates.gender
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    console.log('✅ Product updated:', id)
    return { success: true, data }
  } catch (error) {
    console.error('❌ Error updating product:', error)
    return { success: false, error: String(error) }
  }
}

export async function deleteProduct(id: string) {
  try {
    const { error } = await supabase
      .from('products')
      .update({ is_active: false })
      .eq('id', id)

    if (error) throw error

    console.log('✅ Product deleted (soft):', id)
    return { success: true }
  } catch (error) {
    console.error('❌ Error deleting product:', error)
    return { success: false, error: String(error) }
  }
}

// ============================================================================
// INVENTORY API
// ============================================================================

export async function updateInventory(
  productId: string,
  locationId: string,
  quantity: number,
  updatedBy?: string
) {
  try {
    const { data, error } = await supabase
      .from('inventory')
      .upsert({
        product_id: productId,
        location_id: locationId,
        quantity,
        updated_by: updatedBy || null
      }, {
        onConflict: 'product_id,location_id'
      })
      .select()
      .single()

    if (error) throw error

    console.log('✅ Inventory updated:', productId, locationId)
    return { success: true, data }
  } catch (error) {
    console.error('❌ Error updating inventory:', error)
    return { success: false, error: String(error) }
  }
}

export async function adjustInventory(
  productId: string,
  locationId: string,
  delta: number,
  updatedBy?: string
) {
  try {
    // Get current quantity
    const { data: current } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', productId)
      .eq('location_id', locationId)
      .single()

    const currentQty = current?.quantity || 0
    const newQty = Math.max(0, currentQty + delta)

    return await updateInventory(productId, locationId, newQty, updatedBy)
  } catch (error) {
    console.error('❌ Error adjusting inventory:', error)
    return { success: false, error: String(error) }
  }
}

// ============================================================================
// PURCHASES API
// ============================================================================

export async function getPurchases(filters?: {
  startDate?: string
  endDate?: string
  locationId?: string
}) {
  try {
    let query = supabase
      .from('purchases_detailed')
      .select('*')
      .order('purchase_date', { ascending: false })

    if (filters?.startDate) {
      query = query.gte('purchase_date', filters.startDate)
    }

    if (filters?.endDate) {
      query = query.lte('purchase_date', filters.endDate)
    }

    if (filters?.locationId && filters.locationId !== 'all') {
      query = query.eq('location_id', filters.locationId)
    }

    const { data, error } = await query

    if (error) throw error

    console.log(`✅ Fetched ${data?.length || 0} purchases`)
    return { success: true, data: data || [] }
  } catch (error) {
    console.error('❌ Error fetching purchases:', error)
    return { success: false, error: String(error), data: [] }
  }
}

export async function createPurchase(purchase: {
  productId: string
  locationId: string
  quantity: number
  unitCost: number
  totalCost: number
  supplier?: string
  purchaseDate: string
  referenceNumber?: string
  notes?: string
  createdBy?: string
}) {
  try {
    // Insert purchase record
    const { data, error } = await supabase
      .from('purchases')
      .insert({
        product_id: purchase.productId,
        location_id: purchase.locationId,
        quantity: purchase.quantity,
        unit_cost: purchase.unitCost,
        total_cost: purchase.totalCost,
        supplier: purchase.supplier || null,
        purchase_date: purchase.purchaseDate,
        reference_number: purchase.referenceNumber || null,
        notes: purchase.notes || null,
        created_by: purchase.createdBy || null
      })
      .select()
      .single()

    if (error) throw error

    // Update inventory
    await adjustInventory(
      purchase.productId,
      purchase.locationId,
      purchase.quantity,
      purchase.createdBy
    )

    console.log('✅ Purchase created:', data.id)
    return { success: true, data }
  } catch (error) {
    console.error('❌ Error creating purchase:', error)
    return { success: false, error: String(error) }
  }
}

// ============================================================================
// SALES API
// ============================================================================

export async function getSales(filters?: {
  startDate?: string
  endDate?: string
  locationId?: string
}) {
  try {
    let query = supabase
      .from('sales_detailed')
      .select('*')
      .order('sale_date', { ascending: false })

    if (filters?.startDate) {
      query = query.gte('sale_date', filters.startDate)
    }

    if (filters?.endDate) {
      query = query.lte('sale_date', filters.endDate)
    }

    if (filters?.locationId && filters.locationId !== 'all') {
      query = query.eq('location_id', filters.locationId)
    }

    const { data, error } = await query

    if (error) throw error

    console.log(`✅ Fetched ${data?.length || 0} sales`)
    return { success: true, data: data || [] }
  } catch (error) {
    console.error('❌ Error fetching sales:', error)
    return { success: false, error: String(error), data: [] }
  }
}

export async function createSale(sale: {
  productId: string
  locationId: string
  quantity: number
  unitPrice: number
  totalPrice: number
  customer?: string
  saleDate: string
  referenceNumber?: string
  notes?: string
  createdBy?: string
}) {
  try {
    // Insert sale record
    const { data, error } = await supabase
      .from('sales')
      .insert({
        product_id: sale.productId,
        location_id: sale.locationId,
        quantity: sale.quantity,
        unit_price: sale.unitPrice,
        total_price: sale.totalPrice,
        customer: sale.customer || null,
        sale_date: sale.saleDate,
        reference_number: sale.referenceNumber || null,
        notes: sale.notes || null,
        created_by: sale.createdBy || null
      })
      .select()
      .single()

    if (error) throw error

    // Update inventory (reduce)
    await adjustInventory(
      sale.productId,
      sale.locationId,
      -sale.quantity,
      sale.createdBy
    )

    console.log('✅ Sale created:', data.id)
    return { success: true, data }
  } catch (error) {
    console.error('❌ Error creating sale:', error)
    return { success: false, error: String(error) }
  }
}

// ============================================================================
// TRANSFERS API
// ============================================================================

export async function getTransfers(filters?: {
  startDate?: string
  endDate?: string
}) {
  try {
    let query = supabase
      .from('transfers_detailed')
      .select('*')
      .order('transfer_date', { ascending: false })

    if (filters?.startDate) {
      query = query.gte('transfer_date', filters.startDate)
    }

    if (filters?.endDate) {
      query = query.lte('transfer_date', filters.endDate)
    }

    const { data, error } = await query

    if (error) throw error

    console.log(`✅ Fetched ${data?.length || 0} transfers`)
    return { success: true, data: data || [] }
  } catch (error) {
    console.error('❌ Error fetching transfers:', error)
    return { success: false, error: String(error), data: [] }
  }
}

export async function createTransfer(transfer: {
  productId: string
  fromLocationId: string
  toLocationId: string
  quantity: number
  transferDate: string
  referenceNumber?: string
  notes?: string
  createdBy?: string
}) {
  try {
    // Insert transfer record
    const { data, error } = await supabase
      .from('transfers')
      .insert({
        product_id: transfer.productId,
        from_location_id: transfer.fromLocationId,
        to_location_id: transfer.toLocationId,
        quantity: transfer.quantity,
        transfer_date: transfer.transferDate,
        reference_number: transfer.referenceNumber || null,
        notes: transfer.notes || null,
        created_by: transfer.createdBy || null
      })
      .select()
      .single()

    if (error) throw error

    // Update inventory: reduce from source
    await adjustInventory(
      transfer.productId,
      transfer.fromLocationId,
      -transfer.quantity,
      transfer.createdBy
    )

    // Update inventory: add to destination
    await adjustInventory(
      transfer.productId,
      transfer.toLocationId,
      transfer.quantity,
      transfer.createdBy
    )

    console.log('✅ Transfer created:', data.id)
    return { success: true, data }
  } catch (error) {
    console.error('❌ Error creating transfer:', error)
    return { success: false, error: String(error) }
  }
}

// ============================================================================
// DISPENSING API
// ============================================================================

export async function getDispensing(filters?: {
  startDate?: string
  endDate?: string
}) {
  try {
    let query = supabase
      .from('dispensing')
      .select(`
        *,
        product:products(name, unit),
        location:locations(name)
      `)
      .order('dispensed_date', { ascending: false })

    if (filters?.startDate) {
      query = query.gte('dispensed_date', filters.startDate)
    }

    if (filters?.endDate) {
      query = query.lte('dispensed_date', filters.endDate)
    }

    const { data, error } = await query

    if (error) throw error

    console.log(`✅ Fetched ${data?.length || 0} dispensing records`)
    return { success: true, data: data || [] }
  } catch (error) {
    console.error('❌ Error fetching dispensing:', error)
    return { success: false, error: String(error), data: [] }
  }
}

export async function createDispensing(dispensing: {
  productId: string
  locationId: string
  quantity: number
  purpose: string
  dispensedDate: string
  notes?: string
  createdBy?: string
}) {
  try {
    const { data, error } = await supabase
      .from('dispensing')
      .insert({
        product_id: dispensing.productId,
        location_id: dispensing.locationId,
        quantity: dispensing.quantity,
        purpose: dispensing.purpose,
        dispensed_date: dispensing.dispensedDate,
        notes: dispensing.notes || null,
        created_by: dispensing.createdBy || null
      })
      .select()
      .single()

    if (error) throw error

    // Update inventory (reduce)
    await adjustInventory(
      dispensing.productId,
      dispensing.locationId,
      -dispensing.quantity,
      dispensing.createdBy
    )

    console.log('✅ Dispensing created:', data.id)
    return { success: true, data }
  } catch (error) {
    console.error('❌ Error creating dispensing:', error)
    return { success: false, error: String(error) }
  }
}

// ============================================================================
// LOCATIONS & CATEGORIES
// ============================================================================

export async function getLocations() {
  try {
    const { data, error } = await supabase
      .from('locations')
      .select('*')
      .eq('is_active', true)
      .order('name')

    if (error) throw error

    return { success: true, data: data || [] }
  } catch (error) {
    console.error('❌ Error fetching locations:', error)
    return { success: false, error: String(error), data: [] }
  }
}

export async function getCategories() {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('name')

    if (error) throw error

    return { success: true, data: data || [] }
  } catch (error) {
    console.error('❌ Error fetching categories:', error)
    return { success: false, error: String(error), data: [] }
  }
}

// ============================================================================
// AUDITS API
// ============================================================================

export async function getAudits() {
  try {
    const { data, error } = await supabase
      .from('audits')
      .select(`
        *,
        location:locations(name),
        audit_items(*)
      `)
      .order('audit_date', { ascending: false })

    if (error) throw error

    return { success: true, data: data || [] }
  } catch (error) {
    console.error('❌ Error fetching audits:', error)
    return { success: false, error: String(error), data: [] }
  }
}

export async function createAudit(audit: {
  locationId: string
  auditDate: string
  items: Array<{
    productId: string
    systemCount: number
    physicalCount: number
    variance: number
    notes?: string
  }>
  notes?: string
  createdBy?: string
}) {
  try {
    // Calculate total variance
    const totalVariance = audit.items.reduce((sum, item) => sum + item.variance, 0)

    // Insert audit
    const { data: auditData, error: auditError } = await supabase
      .from('audits')
      .insert({
        location_id: audit.locationId,
        audit_date: audit.auditDate,
        status: 'completed',
        total_variance: totalVariance,
        notes: audit.notes || null,
        created_by: audit.createdBy || null,
        completed_at: new Date().toISOString()
      })
      .select()
      .single()

    if (auditError) throw auditError

    // Insert audit items
    const auditItems = audit.items.map(item => ({
      audit_id: auditData.id,
      product_id: item.productId,
      system_count: item.systemCount,
      physical_count: item.physicalCount,
      variance: item.variance,
      notes: item.notes || null
    }))

    const { error: itemsError } = await supabase
      .from('audit_items')
      .insert(auditItems)

    if (itemsError) throw itemsError

    // Adjust inventory based on variances
    for (const item of audit.items) {
      if (item.variance !== 0) {
        await adjustInventory(
          item.productId,
          audit.locationId,
          item.variance,
          audit.createdBy
        )
      }
    }

    console.log('✅ Audit created:', auditData.id)
    return { success: true, data: auditData }
  } catch (error) {
    console.error('❌ Error creating audit:', error)
    return { success: false, error: String(error) }
  }
}

export { supabase }
