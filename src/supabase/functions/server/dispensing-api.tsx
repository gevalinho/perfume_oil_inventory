// Dispensing API Module - Week 5
// Handles bulk oil dispensing to bottles

import { Hono } from 'npm:hono'
import { createClient } from 'npm:@supabase/supabase-js@2'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

export const dispensingApp = new Hono()

// ============================================================================
// DISPENSING API
// ============================================================================

// Get all dispensing records with filters
dispensingApp.get('/', async (c) => {
  try {
    const locationId = c.req.query('location_id')
    const bulkProductId = c.req.query('bulk_product_id')
    const bottleProductId = c.req.query('bottle_product_id')
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const limit = parseInt(c.req.query('limit') || '50')
    const offset = parseInt(c.req.query('offset') || '0')

    let query = supabase
      .from('dispensing')
      .select(`
        *,
        bulk_product:bulk_product_id(id, name, unit),
        bottle_product:bottle_product_id(id, name, unit),
        location:locations(id, name, code)
      `)
      .order('dispense_date', { ascending: false })
      .order('created_at', { ascending: false })

    // Apply filters
    if (locationId) query = query.eq('location_id', locationId)
    if (bulkProductId) query = query.eq('bulk_product_id', bulkProductId)
    if (bottleProductId) query = query.eq('bottle_product_id', bottleProductId)
    if (startDate) query = query.gte('dispense_date', startDate)
    if (endDate) query = query.lte('dispense_date', endDate)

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
    console.error('Error fetching dispensing records:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get single dispensing record
dispensingApp.get('/:id', async (c) => {
  try {
    const id = c.req.param('id')

    const { data, error } = await supabase
      .from('dispensing')
      .select(`
        *,
        bulk_product:bulk_product_id(id, name, unit),
        bottle_product:bottle_product_id(id, name, unit),
        location:locations(id, name, code)
      `)
      .eq('id', id)
      .single()

    if (error) throw error

    return c.json({ success: true, data })
  } catch (error) {
    console.error('Error fetching dispensing record:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Create new dispensing record
dispensingApp.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const {
      locationId,
      bulkProductId,
      bottleProductId,
      bulkQuantityUsed,
      bottlesProduced,
      fillSizeML,
      wastage,
      dispenseDate,
      batchNumber,
      notes
    } = body

    // Validation
    if (!locationId || !bulkProductId || !bottleProductId) {
      return c.json({
        success: false,
        error: 'Location, bulk product, and bottle product are required'
      }, 400)
    }

    if (!bulkQuantityUsed || bulkQuantityUsed <= 0) {
      return c.json({
        success: false,
        error: 'Valid bulk quantity used is required'
      }, 400)
    }

    if (!bottlesProduced || bottlesProduced <= 0) {
      return c.json({
        success: false,
        error: 'Valid bottles produced quantity is required'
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
    const [bulkProductResult, bottleProductResult, locationResult] = await Promise.all([
      supabase.from('products').select('id, name, unit').eq('id', bulkProductId).single(),
      supabase.from('products').select('id, name, unit').eq('id', bottleProductId).single(),
      supabase.from('locations').select('id, name, code').eq('id', locationId).single()
    ])

    if (bulkProductResult.error || !bulkProductResult.data) {
      return c.json({ success: false, error: 'Bulk product not found' }, 404)
    }
    if (bottleProductResult.error || !bottleProductResult.data) {
      return c.json({ success: false, error: 'Bottle product not found' }, 404)
    }
    if (locationResult.error || !locationResult.data) {
      return c.json({ success: false, error: 'Location not found' }, 404)
    }

    const bulkProduct = bulkProductResult.data
    const bottleProduct = bottleProductResult.data
    const location = locationResult.data

    // Validate bulk product is in KG
    if (bulkProduct.unit !== 'KG') {
      return c.json({
        success: false,
        error: 'Bulk product must be in KG unit'
      }, 400)
    }

    // Validate bottle product is in PIECES
    if (bottleProduct.unit !== 'PIECES') {
      return c.json({
        success: false,
        error: 'Bottle product must be in PIECES unit'
      }, 400)
    }

    // Check if enough bulk stock at location
    const { data: bulkInventory } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', bulkProductId)
      .eq('location_id', locationId)
      .single()

    const availableBulk = parseFloat(bulkInventory?.quantity || 0)
    if (availableBulk < parseFloat(bulkQuantityUsed)) {
      return c.json({
        success: false,
        error: `Insufficient bulk stock. Available: ${availableBulk} KG, Required: ${bulkQuantityUsed} KG`
      }, 400)
    }

    // Create dispensing record
    const { data: dispensing, error: dispensingError } = await supabase
      .from('dispensing')
      .insert([{
        location_id: locationId,
        bulk_product_id: bulkProductId,
        bottle_product_id: bottleProductId,
        bulk_quantity_used: parseFloat(bulkQuantityUsed),
        bottles_produced: parseFloat(bottlesProduced),
        fill_size_ml: fillSizeML ? parseFloat(fillSizeML) : null,
        wastage: wastage ? parseFloat(wastage) : 0,
        dispense_date: dispenseDate || new Date().toISOString().split('T')[0],
        batch_number: batchNumber || null,
        notes: notes || null,
        created_by: userEmail
      }])
      .select()
      .single()

    if (dispensingError) throw dispensingError

    // Update inventory:
    // 1. Decrease bulk oil
    const { data: currentBulkInv } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', bulkProductId)
      .eq('location_id', locationId)
      .single()

    const currentBulkQty = parseFloat(currentBulkInv?.quantity || 0)
    const newBulkQty = currentBulkQty - parseFloat(bulkQuantityUsed)

    await supabase
      .from('inventory')
      .update({
        quantity: newBulkQty,
        last_updated: new Date().toISOString()
      })
      .eq('product_id', bulkProductId)
      .eq('location_id', locationId)

    // 2. Increase bottles
    const { data: currentBottleInv } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', bottleProductId)
      .eq('location_id', locationId)
      .single()

    const currentBottleQty = parseFloat(currentBottleInv?.quantity || 0)
    const newBottleQty = currentBottleQty + parseFloat(bottlesProduced)

    await supabase
      .from('inventory')
      .upsert({
        product_id: bottleProductId,
        location_id: locationId,
        quantity: newBottleQty,
        last_updated: new Date().toISOString()
      }, {
        onConflict: 'product_id,location_id'
      })

    // Log activity
    await logActivity(
      userEmail,
      'DISPENSE',
      'dispensing',
      dispensing.id,
      `Dispensed ${bulkQuantityUsed}KG of ${bulkProduct.name} into ${bottlesProduced} bottles of ${bottleProduct.name} at ${location.name}`,
      {
        dispensingId: dispensing.id,
        locationId,
        locationName: location.name,
        bulkProductId,
        bulkProductName: bulkProduct.name,
        bulkQuantityUsed,
        bottleProductId,
        bottleProductName: bottleProduct.name,
        bottlesProduced,
        wastage
      }
    )

    // Return enriched data
    return c.json({
      success: true,
      data: {
        ...dispensing,
        bulk_product: bulkProduct,
        bottle_product: bottleProduct,
        location,
        newBulkQty,
        newBottleQty
      },
      message: 'Dispensing recorded successfully. Inventory updated.'
    })
  } catch (error) {
    console.error('Error creating dispensing record:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Update dispensing record (limited - only notes and batch number)
dispensingApp.put('/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const body = await c.req.json()
    const { batchNumber, notes } = body

    const { data, error } = await supabase
      .from('dispensing')
      .update({
        batch_number: batchNumber,
        notes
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
      'dispensing',
      id,
      'Updated dispensing record'
    )

    return c.json({ success: true, data })
  } catch (error) {
    console.error('Error updating dispensing record:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get dispensing statistics
dispensingApp.get('/stats/summary', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const locationId = c.req.query('location_id')

    let query = supabase
      .from('dispensing')
      .select('bulk_quantity_used, bottles_produced, wastage, dispense_date, location_id')

    if (startDate) query = query.gte('dispense_date', startDate)
    if (endDate) query = query.lte('dispense_date', endDate)
    if (locationId) query = query.eq('location_id', locationId)

    const { data, error } = await query

    if (error) throw error

    // Calculate statistics
    const totalDispensing = data?.length || 0
    const totalBulkUsed = data?.reduce((sum, d) => sum + parseFloat(d.bulk_quantity_used || 0), 0) || 0
    const totalBottlesProduced = data?.reduce((sum, d) => sum + parseFloat(d.bottles_produced || 0), 0) || 0
    const totalWastage = data?.reduce((sum, d) => sum + parseFloat(d.wastage || 0), 0) || 0
    const wastagePercentage = totalBulkUsed > 0 ? (totalWastage / totalBulkUsed) * 100 : 0

    // Group by location
    const byLocation: any = {}
    data?.forEach(dispense => {
      const locId = dispense.location_id
      if (!byLocation[locId]) {
        byLocation[locId] = { count: 0, bulkUsed: 0, bottlesProduced: 0, wastage: 0 }
      }
      byLocation[locId].count++
      byLocation[locId].bulkUsed += parseFloat(dispense.bulk_quantity_used || 0)
      byLocation[locId].bottlesProduced += parseFloat(dispense.bottles_produced || 0)
      byLocation[locId].wastage += parseFloat(dispense.wastage || 0)
    })

    return c.json({
      success: true,
      data: {
        totalDispensing,
        totalBulkUsed,
        totalBottlesProduced,
        totalWastage,
        wastagePercentage,
        byLocation
      }
    })
  } catch (error) {
    console.error('Error fetching dispensing stats:', error)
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
