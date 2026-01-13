// Stock Adjustments API Module - Week 5
// Handles stock adjustments, corrections, audit, and variance tracking

import { Hono } from 'npm:hono'
import { createClient } from 'npm:@supabase/supabase-js@2'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

export const adjustmentsApp = new Hono()

// ============================================================================
// STOCK ADJUSTMENTS API
// ============================================================================

// Get all adjustments with filters
adjustmentsApp.get('/', async (c) => {
  try {
    const locationId = c.req.query('location_id')
    const productId = c.req.query('product_id')
    const adjustmentType = c.req.query('adjustment_type')
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const limit = parseInt(c.req.query('limit') || '50')
    const offset = parseInt(c.req.query('offset') || '0')

    let query = supabase
      .from('adjustments')
      .select(`
        *,
        product:products(id, name, unit),
        location:locations(id, name, code)
      `)
      .order('adjustment_date', { ascending: false })
      .order('created_at', { ascending: false })

    // Apply filters
    if (locationId) query = query.eq('location_id', locationId)
    if (productId) query = query.eq('product_id', productId)
    if (adjustmentType) query = query.eq('adjustment_type', adjustmentType)
    if (startDate) query = query.gte('adjustment_date', startDate)
    if (endDate) query = query.lte('adjustment_date', endDate)

    // Pagination
    query = query.range(offset, offset + limit - 1)

    const { data, error } = await query

    if (error) throw error

    return c.json({
      success: true,
      data,
      pagination: {
        limit,
        offset,
        total: data?.length || 0
      }
    })
  } catch (error) {
    console.error('Error fetching adjustments:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get single adjustment
adjustmentsApp.get('/:id', async (c) => {
  try {
    const id = c.req.param('id')

    const { data, error } = await supabase
      .from('adjustments')
      .select(`
        *,
        product:products(id, name, unit),
        location:locations(id, name, code)
      `)
      .eq('id', id)
      .single()

    if (error) throw error

    return c.json({ success: true, data })
  } catch (error) {
    console.error('Error fetching adjustment:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Create new adjustment
adjustmentsApp.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const {
      locationId,
      productId,
      adjustmentType,
      quantityBefore,
      quantityAfter,
      quantityChange,
      reason,
      adjustmentDate,
      referenceNumber,
      notes
    } = body

    // Validation
    if (!locationId || !productId || !adjustmentType) {
      return c.json({
        success: false,
        error: 'Location, product, and adjustment type are required'
      }, 400)
    }

    if (!reason || !reason.trim()) {
      return c.json({
        success: false,
        error: 'Reason is required for all adjustments'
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

    // Get product and location details
    const [productResult, locationResult] = await Promise.all([
      supabase.from('products').select('id, name, unit').eq('id', productId).single(),
      supabase.from('locations').select('id, name, code').eq('id', locationId).single()
    ])

    if (productResult.error || !productResult.data) {
      return c.json({ success: false, error: 'Product not found' }, 404)
    }
    if (locationResult.error || !locationResult.data) {
      return c.json({ success: false, error: 'Location not found' }, 404)
    }

    const product = productResult.data
    const location = locationResult.data

    // Get current inventory
    const { data: currentInventory } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', productId)
      .eq('location_id', locationId)
      .single()

    const currentQty = parseFloat(currentInventory?.quantity || 0)

    // Calculate adjustment values
    let qtyBefore = currentQty
    let qtyAfter = currentQty
    let qtyChange = 0

    if (quantityAfter !== undefined && quantityAfter !== null) {
      // User provided the new quantity (stock count/audit)
      qtyBefore = currentQty
      qtyAfter = parseFloat(quantityAfter)
      qtyChange = qtyAfter - qtyBefore
    } else if (quantityChange !== undefined && quantityChange !== null) {
      // User provided the change amount (increase/decrease)
      qtyBefore = currentQty
      qtyChange = parseFloat(quantityChange)
      qtyAfter = qtyBefore + qtyChange
    } else {
      return c.json({
        success: false,
        error: 'Either quantityAfter or quantityChange must be provided'
      }, 400)
    }

    // Validate final quantity is not negative
    if (qtyAfter < 0) {
      return c.json({
        success: false,
        error: `Adjustment would result in negative inventory: ${qtyAfter}`
      }, 400)
    }

    // Create adjustment record
    const { data: adjustment, error: adjustmentError } = await supabase
      .from('adjustments')
      .insert([{
        location_id: locationId,
        product_id: productId,
        adjustment_type: adjustmentType,
        quantity_before: qtyBefore,
        quantity_after: qtyAfter,
        quantity_change: qtyChange,
        reason: reason,
        adjustment_date: adjustmentDate || new Date().toISOString().split('T')[0],
        reference_number: referenceNumber || null,
        notes: notes || null,
        created_by: userEmail
      }])
      .select()
      .single()

    if (adjustmentError) throw adjustmentError

    // Update inventory
    await supabase
      .from('inventory')
      .upsert({
        product_id: productId,
        location_id: locationId,
        quantity: qtyAfter,
        last_updated: new Date().toISOString()
      }, {
        onConflict: 'product_id,location_id'
      })

    // Log activity
    const changeDesc = qtyChange >= 0 ? `+${qtyChange}` : `${qtyChange}`
    await logActivity(
      userEmail,
      'ADJUST',
      'adjustment',
      adjustment.id,
      `${adjustmentType}: ${product.name} at ${location.name} - ${changeDesc}${product.unit} (${qtyBefore} → ${qtyAfter}) - Reason: ${reason}`,
      {
        adjustmentId: adjustment.id,
        locationId,
        locationName: location.name,
        productId,
        productName: product.name,
        adjustmentType,
        quantityBefore: qtyBefore,
        quantityAfter: qtyAfter,
        quantityChange: qtyChange,
        reason
      }
    )

    // Return enriched data
    return c.json({
      success: true,
      data: {
        ...adjustment,
        product,
        location
      },
      message: 'Adjustment recorded successfully. Inventory updated.'
    })
  } catch (error) {
    console.error('Error creating adjustment:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Update adjustment (limited - only notes and reference)
adjustmentsApp.put('/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const body = await c.req.json()
    const { notes, referenceNumber } = body

    const { data, error } = await supabase
      .from('adjustments')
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
      'adjustment',
      id,
      'Updated adjustment notes/reference'
    )

    return c.json({ success: true, data })
  } catch (error) {
    console.error('Error updating adjustment:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get adjustment statistics
adjustmentsApp.get('/stats/summary', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const locationId = c.req.query('location_id')

    let query = supabase
      .from('adjustments')
      .select('adjustment_type, quantity_change, adjustment_date, location_id')

    if (startDate) query = query.gte('adjustment_date', startDate)
    if (endDate) query = query.lte('adjustment_date', endDate)
    if (locationId) query = query.eq('location_id', locationId)

    const { data, error } = await query

    if (error) throw error

    // Calculate statistics
    const totalAdjustments = data?.length || 0
    
    const byType: any = {}
    data?.forEach(adj => {
      const type = adj.adjustment_type
      if (!byType[type]) {
        byType[type] = { count: 0, totalChange: 0, increases: 0, decreases: 0 }
      }
      byType[type].count++
      byType[type].totalChange += parseFloat(adj.quantity_change || 0)
      if (parseFloat(adj.quantity_change || 0) > 0) {
        byType[type].increases++
      } else if (parseFloat(adj.quantity_change || 0) < 0) {
        byType[type].decreases++
      }
    })

    // Group by location
    const byLocation: any = {}
    data?.forEach(adj => {
      const locId = adj.location_id
      if (!byLocation[locId]) {
        byLocation[locId] = { count: 0, totalChange: 0 }
      }
      byLocation[locId].count++
      byLocation[locId].totalChange += parseFloat(adj.quantity_change || 0)
    })

    return c.json({
      success: true,
      data: {
        totalAdjustments,
        byType,
        byLocation
      }
    })
  } catch (error) {
    console.error('Error fetching adjustment stats:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get common adjustment reasons
adjustmentsApp.get('/reasons/common', async (c) => {
  try {
    const limit = parseInt(c.req.query('limit') || '10')

    const { data, error } = await supabase
      .from('adjustments')
      .select('reason')
      .not('reason', 'is', null)
      .order('created_at', { ascending: false })
      .limit(limit * 3) // Get more for deduplication

    if (error) throw error

    // Get unique reasons
    const uniqueReasons = [...new Set(
      data?.map(a => a.reason).filter(r => r && r.trim())
    )].slice(0, limit)

    return c.json({ success: true, data: uniqueReasons })
  } catch (error) {
    console.error('Error fetching reasons:', error)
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
