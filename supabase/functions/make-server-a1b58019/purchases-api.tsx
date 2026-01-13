// Purchases API Module - Week 2
// Handles recording new stock purchases and updating inventory

import { Hono } from 'npm:hono'
import { createClient } from 'npm:@supabase/supabase-js@2'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

export const purchasesApp = new Hono()

// ============================================================================
// PURCHASES API
// ============================================================================

// Get all purchases with filters
purchasesApp.get('/', async (c) => {
  try {
    const locationId = c.req.query('location_id')
    const productId = c.req.query('product_id')
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const limit = parseInt(c.req.query('limit') || '50')
    const offset = parseInt(c.req.query('offset') || '0')

    let query = supabase
      .from('purchases')
      .select(`
        *,
        product:products(id, name, unit),
        location:locations(id, name, code)
      `)
      .order('purchase_date', { ascending: false })
      .order('created_at', { ascending: false })

    // Apply filters
    if (locationId) query = query.eq('location_id', locationId)
    if (productId) query = query.eq('product_id', productId)
    if (startDate) query = query.gte('purchase_date', startDate)
    if (endDate) query = query.lte('purchase_date', endDate)

    // Pagination
    query = query.range(offset, offset + limit - 1)

    const { data, error, count } = await query

    if (error) throw error

    return c.json({
      success: true,
      data,
      pagination: {
        limit,
        offset,
        total: count || data?.length || 0
      }
    })
  } catch (error) {
    console.error('Error fetching purchases:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get single purchase
purchasesApp.get('/:id', async (c) => {
  try {
    const id = c.req.param('id')

    const { data, error } = await supabase
      .from('purchases')
      .select(`
        *,
        product:products(id, name, unit, wac),
        location:locations(id, name, code)
      `)
      .eq('id', id)
      .single()

    if (error) throw error

    return c.json({ success: true, data })
  } catch (error) {
    console.error('Error fetching purchase:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Create new purchase
purchasesApp.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const {
      productId,
      locationId,
      quantity,
      unitCost,
      supplier,
      purchaseDate,
      referenceNumber,
      notes
    } = body

    // Validation
    if (!productId || !locationId || !quantity || quantity <= 0) {
      return c.json({
        success: false,
        error: 'Product, location, and valid quantity are required'
      }, 400)
    }

    if (!unitCost || unitCost < 0) {
      return c.json({
        success: false,
        error: 'Valid unit cost is required'
      }, 400)
    }

    // Get user email
    const authHeader = c.req.header('Authorization')
    const token = authHeader?.split(' ')[1]
    let userEmail = 'system'

    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token)
      if (user) userEmail = user.email || 'system'
    }

    // Get product details
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id, name, unit, wac')
      .eq('id', productId)
      .single()

    if (productError || !product) {
      return c.json({ success: false, error: 'Product not found' }, 404)
    }

    // Get location details
    const { data: location, error: locationError } = await supabase
      .from('locations')
      .select('id, name, code')
      .eq('id', locationId)
      .single()

    if (locationError || !location) {
      return c.json({ success: false, error: 'Location not found' }, 404)
    }

    const totalCost = quantity * unitCost

    // Start transaction-like operations
    // 1. Create purchase record
    const { data: purchase, error: purchaseError } = await supabase
      .from('purchases')
      .insert([{
        product_id: productId,
        location_id: locationId,
        quantity: parseFloat(quantity),
        unit_cost: parseFloat(unitCost),
        total_cost: parseFloat(totalCost),
        supplier: supplier || null,
        purchase_date: purchaseDate || new Date().toISOString().split('T')[0],
        reference_number: referenceNumber || null,
        notes: notes || null,
        created_by: userEmail
      }])
      .select()
      .single()

    if (purchaseError) throw purchaseError

    // 2. Get current inventory at this location
    const { data: currentInventory } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', productId)
      .eq('location_id', locationId)
      .single()

    const currentQty = currentInventory?.quantity || 0
    const newQty = parseFloat(currentQty) + parseFloat(quantity)

    // 3. Update inventory
    const { error: inventoryError } = await supabase
      .from('inventory')
      .upsert({
        product_id: productId,
        location_id: locationId,
        quantity: newQty,
        last_updated: new Date().toISOString()
      }, {
        onConflict: 'product_id,location_id'
      })

    if (inventoryError) {
      console.error('Error updating inventory:', inventoryError)
      // Log but don't fail - purchase is already recorded
    }

    // 4. Calculate new WAC
    const { data: allInventory } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', productId)

    const totalQuantity = allInventory?.reduce((sum, inv) => 
      sum + parseFloat(inv.quantity || 0), 0
    ) || newQty

    // WAC formula: ((old_qty * old_wac) + (new_qty * new_cost)) / total_qty
    const oldWac = parseFloat(product.wac || 0)
    const oldTotalQty = totalQuantity - parseFloat(quantity)
    const newWac = oldTotalQty > 0
      ? ((oldTotalQty * oldWac) + (parseFloat(quantity) * parseFloat(unitCost))) / totalQuantity
      : parseFloat(unitCost)

    // 5. Update product WAC
    await supabase
      .from('products')
      .update({ wac: newWac })
      .eq('id', productId)

    // 6. Log activity
    await logActivity(
      userEmail,
      'PURCHASE',
      'purchase',
      purchase.id,
      `Purchased ${quantity}${product.unit} of ${product.name} at ${location.name}`,
      {
        productId,
        productName: product.name,
        locationId,
        locationName: location.name,
        quantity,
        unitCost,
        totalCost,
        oldWac,
        newWac
      }
    )

    // Return purchase with enriched data
    return c.json({
      success: true,
      data: {
        ...purchase,
        product,
        location,
        newWac,
        newInventoryQty: newQty
      }
    })
  } catch (error) {
    console.error('Error creating purchase:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Update purchase (limited - only notes and reference)
purchasesApp.put('/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const body = await c.req.json()
    const { notes, referenceNumber } = body

    const { data, error } = await supabase
      .from('purchases')
      .update({
        notes,
        reference_number: referenceNumber
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    // Get user email
    const authHeader = c.req.header('Authorization')
    const token = authHeader?.split(' ')[1]
    let userEmail = 'system'

    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token)
      if (user) userEmail = user.email || 'system'
    }

    await logActivity(
      userEmail,
      'UPDATE',
      'purchase',
      id,
      'Updated purchase notes/reference'
    )

    return c.json({ success: true, data })
  } catch (error) {
    console.error('Error updating purchase:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Delete purchase (soft delete - mark as cancelled)
// Note: This does NOT reverse inventory. Use adjustments for that.
purchasesApp.delete('/:id', async (c) => {
  try {
    const id = c.req.param('id')

    // Add notes that it's deleted
    const { data, error } = await supabase
      .from('purchases')
      .update({
        notes: (await supabase.from('purchases').select('notes').eq('id', id).single()).data?.notes + ' [DELETED]'
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    // Get user email
    const authHeader = c.req.header('Authorization')
    const token = authHeader?.split(' ')[1]
    let userEmail = 'system'

    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token)
      if (user) userEmail = user.email || 'system'
    }

    await logActivity(
      userEmail,
      'DELETE',
      'purchase',
      id,
      'Marked purchase as deleted (inventory not reversed - use adjustment if needed)'
    )

    return c.json({
      success: true,
      message: 'Purchase marked as deleted. Use stock adjustment to reverse inventory if needed.',
      data
    })
  } catch (error) {
    console.error('Error deleting purchase:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get purchase statistics
purchasesApp.get('/stats/summary', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const locationId = c.req.query('location_id')

    let query = supabase
      .from('purchases')
      .select('quantity, total_cost, purchase_date, location_id')

    if (startDate) query = query.gte('purchase_date', startDate)
    if (endDate) query = query.lte('purchase_date', endDate)
    if (locationId) query = query.eq('location_id', locationId)

    const { data, error } = await query

    if (error) throw error

    // Calculate statistics
    const totalPurchases = data?.length || 0
    const totalCost = data?.reduce((sum, p) => sum + parseFloat(p.total_cost || 0), 0) || 0
    const totalQuantity = data?.reduce((sum, p) => sum + parseFloat(p.quantity || 0), 0) || 0

    // Group by location
    const byLocation: any = {}
    data?.forEach(purchase => {
      const locId = purchase.location_id
      if (!byLocation[locId]) {
        byLocation[locId] = { count: 0, totalCost: 0, totalQuantity: 0 }
      }
      byLocation[locId].count++
      byLocation[locId].totalCost += parseFloat(purchase.total_cost || 0)
      byLocation[locId].totalQuantity += parseFloat(purchase.quantity || 0)
    })

    // Group by date (last 30 days)
    const byDate: any = {}
    data?.forEach(purchase => {
      const date = purchase.purchase_date
      if (!byDate[date]) {
        byDate[date] = { count: 0, totalCost: 0 }
      }
      byDate[date].count++
      byDate[date].totalCost += parseFloat(purchase.total_cost || 0)
    })

    return c.json({
      success: true,
      data: {
        totalPurchases,
        totalCost,
        totalQuantity,
        averageCost: totalPurchases > 0 ? totalCost / totalPurchases : 0,
        byLocation,
        byDate
      }
    })
  } catch (error) {
    console.error('Error fetching purchase stats:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get recent suppliers
purchasesApp.get('/suppliers/recent', async (c) => {
  try {
    const limit = parseInt(c.req.query('limit') || '20')

    const { data, error } = await supabase
      .from('purchases')
      .select('supplier')
      .not('supplier', 'is', null)
      .order('created_at', { ascending: false })
      .limit(limit * 3) // Get more to deduplicate

    if (error) throw error

    // Get unique suppliers
    const uniqueSuppliers = [...new Set(
      data?.map(p => p.supplier).filter(s => s && s.trim())
    )].slice(0, limit)

    return c.json({ success: true, data: uniqueSuppliers })
  } catch (error) {
    console.error('Error fetching suppliers:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function logActivity(
  userEmail: string,
  action: string,
  entityType: string,
  entityId: string,
  description: string,
  metadata: any = {}
) {
  try {
    await supabase.from('activity_log').insert([{
      user_email: userEmail,
      action,
      entity_type: entityType,
      entity_id: entityId,
      description,
      metadata
    }])
  } catch (error) {
    console.error('Error logging activity:', error)
    // Don't throw - activity logging should not break main operation
  }
}
