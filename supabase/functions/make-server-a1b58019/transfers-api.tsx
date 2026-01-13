// Transfers API Module - Week 3
// Handles inter-location stock transfers with approval workflow

import { Hono } from 'npm:hono'
import { createClient } from 'npm:@supabase/supabase-js@2'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

export const transfersApp = new Hono()

// ============================================================================
// TRANSFERS API
// ============================================================================

// Get all transfers with filters
transfersApp.get('/', async (c) => {
  try {
    const status = c.req.query('status')
    const fromLocationId = c.req.query('from_location_id')
    const toLocationId = c.req.query('to_location_id')
    const productId = c.req.query('product_id')
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const limit = parseInt(c.req.query('limit') || '50')
    const offset = parseInt(c.req.query('offset') || '0')

    let query = supabase
      .from('transfers')
      .select(`
        *,
        product:products(id, name, unit),
        from_location:from_location_id(id, name, code),
        to_location:to_location_id(id, name, code)
      `)
      .order('request_date', { ascending: false })

    // Apply filters
    if (status) query = query.eq('status', status)
    if (fromLocationId) query = query.eq('from_location_id', fromLocationId)
    if (toLocationId) query = query.eq('to_location_id', toLocationId)
    if (productId) query = query.eq('product_id', productId)
    if (startDate) query = query.gte('request_date', startDate)
    if (endDate) query = query.lte('request_date', endDate)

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
    console.error('Error fetching transfers:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get single transfer
transfersApp.get('/:id', async (c) => {
  try {
    const id = c.req.param('id')

    const { data, error } = await supabase
      .from('transfers')
      .select(`
        *,
        product:products(id, name, unit),
        from_location:from_location_id(id, name, code),
        to_location:to_location_id(id, name, code)
      `)
      .eq('id', id)
      .single()

    if (error) throw error

    return c.json({ success: true, data })
  } catch (error) {
    console.error('Error fetching transfer:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Create new transfer request
transfersApp.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const {
      productId,
      fromLocationId,
      toLocationId,
      quantity,
      notes
    } = body

    // Validation
    if (!productId || !fromLocationId || !toLocationId || !quantity || quantity <= 0) {
      return c.json({
        success: false,
        error: 'Product, from/to locations, and valid quantity are required'
      }, 400)
    }

    if (fromLocationId === toLocationId) {
      return c.json({
        success: false,
        error: 'From and To locations must be different'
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

    // Check if enough stock at source location
    const { data: sourceInventory, error: invError } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', productId)
      .eq('location_id', fromLocationId)
      .single()

    if (invError || !sourceInventory) {
      return c.json({
        success: false,
        error: 'No inventory found at source location'
      }, 400)
    }

    const availableQty = parseFloat(sourceInventory.quantity || 0)
    if (availableQty < parseFloat(quantity)) {
      return c.json({
        success: false,
        error: `Insufficient stock. Available: ${availableQty}, Requested: ${quantity}`
      }, 400)
    }

    // Get product and location details
    const [productResult, fromLocResult, toLocResult] = await Promise.all([
      supabase.from('products').select('name, unit').eq('id', productId).single(),
      supabase.from('locations').select('name, code').eq('id', fromLocationId).single(),
      supabase.from('locations').select('name, code').eq('id', toLocationId).single()
    ])

    if (productResult.error || !productResult.data) {
      return c.json({ success: false, error: 'Product not found' }, 404)
    }
    if (fromLocResult.error || !fromLocResult.data) {
      return c.json({ success: false, error: 'Source location not found' }, 404)
    }
    if (toLocResult.error || !toLocResult.data) {
      return c.json({ success: false, error: 'Destination location not found' }, 404)
    }

    const product = productResult.data
    const fromLoc = fromLocResult.data
    const toLoc = toLocResult.data

    // Create transfer request
    const { data: transfer, error: transferError } = await supabase
      .from('transfers')
      .insert([{
        product_id: productId,
        from_location_id: fromLocationId,
        to_location_id: toLocationId,
        quantity: parseFloat(quantity),
        status: 'Pending',
        requested_by: userEmail,
        notes: notes || null
      }])
      .select()
      .single()

    if (transferError) throw transferError

    // Log activity
    await logActivity(
      userEmail,
      'CREATE',
      'transfer',
      transfer.id,
      `Requested transfer of ${quantity}${product.unit} ${product.name} from ${fromLoc.name} to ${toLoc.name}`,
      {
        productId,
        productName: product.name,
        fromLocationId,
        fromLocationName: fromLoc.name,
        toLocationId,
        toLocationName: toLoc.name,
        quantity
      }
    )

    return c.json({
      success: true,
      data: {
        ...transfer,
        product,
        from_location: fromLoc,
        to_location: toLoc
      }
    })
  } catch (error) {
    console.error('Error creating transfer:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Approve transfer
transfersApp.post('/:id/approve', async (c) => {
  try {
    const id = c.req.param('id')

    // Get user email
    const authHeader = c.req.header('Authorization')
    const token = authHeader?.split(' ')[1]
    let userEmail = 'system'

    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token)
      if (user) userEmail = user.email || 'system'
    }

    // Get transfer details
    const { data: transfer, error: transferError } = await supabase
      .from('transfers')
      .select(`
        *,
        product:products(name, unit),
        from_location:from_location_id(name),
        to_location:to_location_id(name)
      `)
      .eq('id', id)
      .single()

    if (transferError || !transfer) {
      return c.json({ success: false, error: 'Transfer not found' }, 404)
    }

    if (transfer.status !== 'Pending') {
      return c.json({
        success: false,
        error: `Cannot approve transfer with status: ${transfer.status}`
      }, 400)
    }

    // Update transfer status
    const { data: updatedTransfer, error: updateError } = await supabase
      .from('transfers')
      .update({
        status: 'In Transit',
        approved_by: userEmail
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) throw updateError

    // Log activity
    await logActivity(
      userEmail,
      'APPROVE',
      'transfer',
      id,
      `Approved transfer of ${transfer.quantity}${transfer.product.unit} ${transfer.product.name} from ${transfer.from_location.name} to ${transfer.to_location.name}`,
      {
        transferId: id,
        approvedBy: userEmail
      }
    )

    return c.json({ success: true, data: updatedTransfer })
  } catch (error) {
    console.error('Error approving transfer:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Complete transfer (executes the actual stock movement)
transfersApp.post('/:id/complete', async (c) => {
  try {
    const id = c.req.param('id')

    // Get user email
    const authHeader = c.req.header('Authorization')
    const token = authHeader?.split(' ')[1]
    let userEmail = 'system'

    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token)
      if (user) userEmail = user.email || 'system'
    }

    // Get transfer details
    const { data: transfer, error: transferError } = await supabase
      .from('transfers')
      .select(`
        *,
        product:products(name, unit),
        from_location:from_location_id(name),
        to_location:to_location_id(name)
      `)
      .eq('id', id)
      .single()

    if (transferError || !transfer) {
      return c.json({ success: false, error: 'Transfer not found' }, 404)
    }

    // Can complete from Pending or In Transit
    if (!['Pending', 'In Transit'].includes(transfer.status)) {
      return c.json({
        success: false,
        error: `Cannot complete transfer with status: ${transfer.status}`
      }, 400)
    }

    // Check source has enough stock
    const { data: sourceInventory } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', transfer.product_id)
      .eq('location_id', transfer.from_location_id)
      .single()

    const availableQty = parseFloat(sourceInventory?.quantity || 0)
    if (availableQty < parseFloat(transfer.quantity)) {
      return c.json({
        success: false,
        error: `Insufficient stock at source. Available: ${availableQty}, Required: ${transfer.quantity}`
      }, 400)
    }

    // Execute the transfer:
    // 1. Decrease stock at source location
    const newSourceQty = availableQty - parseFloat(transfer.quantity)
    await supabase
      .from('inventory')
      .update({
        quantity: newSourceQty,
        last_updated: new Date().toISOString()
      })
      .eq('product_id', transfer.product_id)
      .eq('location_id', transfer.from_location_id)

    // 2. Increase stock at destination location
    const { data: destInventory } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', transfer.product_id)
      .eq('location_id', transfer.to_location_id)
      .single()

    const currentDestQty = parseFloat(destInventory?.quantity || 0)
    const newDestQty = currentDestQty + parseFloat(transfer.quantity)

    await supabase
      .from('inventory')
      .upsert({
        product_id: transfer.product_id,
        location_id: transfer.to_location_id,
        quantity: newDestQty,
        last_updated: new Date().toISOString()
      }, {
        onConflict: 'product_id,location_id'
      })

    // 3. Update transfer status
    const { data: updatedTransfer, error: updateError } = await supabase
      .from('transfers')
      .update({
        status: 'Completed',
        completed_date: new Date().toISOString(),
        approved_by: transfer.approved_by || userEmail
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) throw updateError

    // Log activity
    await logActivity(
      userEmail,
      'COMPLETE',
      'transfer',
      id,
      `Completed transfer of ${transfer.quantity}${transfer.product.unit} ${transfer.product.name} from ${transfer.from_location.name} to ${transfer.to_location.name}`,
      {
        transferId: id,
        completedBy: userEmail,
        sourceNewQty: newSourceQty,
        destNewQty: newDestQty
      }
    )

    return c.json({
      success: true,
      data: updatedTransfer,
      message: 'Transfer completed successfully. Inventory updated.'
    })
  } catch (error) {
    console.error('Error completing transfer:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Reject transfer
transfersApp.post('/:id/reject', async (c) => {
  try {
    const id = c.req.param('id')
    const body = await c.req.json()
    const { reason } = body

    // Get user email
    const authHeader = c.req.header('Authorization')
    const token = authHeader?.split(' ')[1]
    let userEmail = 'system'

    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token)
      if (user) userEmail = user.email || 'system'
    }

    // Get transfer details
    const { data: transfer, error: transferError } = await supabase
      .from('transfers')
      .select(`
        *,
        product:products(name, unit),
        from_location:from_location_id(name),
        to_location:to_location_id(name)
      `)
      .eq('id', id)
      .single()

    if (transferError || !transfer) {
      return c.json({ success: false, error: 'Transfer not found' }, 404)
    }

    if (transfer.status !== 'Pending') {
      return c.json({
        success: false,
        error: `Cannot reject transfer with status: ${transfer.status}`
      }, 400)
    }

    // Update transfer status
    const rejectionNote = reason ? `REJECTED: ${reason}` : 'REJECTED'
    const updatedNotes = transfer.notes ? `${transfer.notes}\n${rejectionNote}` : rejectionNote

    const { data: updatedTransfer, error: updateError } = await supabase
      .from('transfers')
      .update({
        status: 'Rejected',
        notes: updatedNotes,
        approved_by: userEmail
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) throw updateError

    // Log activity
    await logActivity(
      userEmail,
      'REJECT',
      'transfer',
      id,
      `Rejected transfer of ${transfer.quantity}${transfer.product.unit} ${transfer.product.name}. Reason: ${reason || 'Not specified'}`,
      {
        transferId: id,
        rejectedBy: userEmail,
        reason
      }
    )

    return c.json({ success: true, data: updatedTransfer })
  } catch (error) {
    console.error('Error rejecting transfer:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Cancel transfer
transfersApp.post('/:id/cancel', async (c) => {
  try {
    const id = c.req.param('id')
    const body = await c.req.json()
    const { reason } = body

    // Get user email
    const authHeader = c.req.header('Authorization')
    const token = authHeader?.split(' ')[1]
    let userEmail = 'system'

    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token)
      if (user) userEmail = user.email || 'system'
    }

    // Get transfer details
    const { data: transfer, error: transferError } = await supabase
      .from('transfers')
      .select(`
        *,
        product:products(name, unit),
        from_location:from_location_id(name),
        to_location:to_location_id(name)
      `)
      .eq('id', id)
      .single()

    if (transferError || !transfer) {
      return c.json({ success: false, error: 'Transfer not found' }, 404)
    }

    // Can only cancel Pending or In Transit
    if (!['Pending', 'In Transit'].includes(transfer.status)) {
      return c.json({
        success: false,
        error: `Cannot cancel transfer with status: ${transfer.status}`
      }, 400)
    }

    // Update transfer status
    const cancellationNote = reason ? `CANCELLED: ${reason}` : 'CANCELLED'
    const updatedNotes = transfer.notes ? `${transfer.notes}\n${cancellationNote}` : cancellationNote

    const { data: updatedTransfer, error: updateError } = await supabase
      .from('transfers')
      .update({
        status: 'Cancelled',
        notes: updatedNotes
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) throw updateError

    // Log activity
    await logActivity(
      userEmail,
      'CANCEL',
      'transfer',
      id,
      `Cancelled transfer of ${transfer.quantity}${transfer.product.unit} ${transfer.product.name}. Reason: ${reason || 'Not specified'}`,
      {
        transferId: id,
        cancelledBy: userEmail,
        reason
      }
    )

    return c.json({ success: true, data: updatedTransfer })
  } catch (error) {
    console.error('Error cancelling transfer:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get transfer statistics
transfersApp.get('/stats/summary', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')

    let query = supabase
      .from('transfers')
      .select('status, quantity, request_date, from_location_id, to_location_id')

    if (startDate) query = query.gte('request_date', startDate)
    if (endDate) query = query.lte('request_date', endDate)

    const { data, error } = await query

    if (error) throw error

    // Calculate statistics
    const totalTransfers = data?.length || 0
    const pendingCount = data?.filter(t => t.status === 'Pending').length || 0
    const inTransitCount = data?.filter(t => t.status === 'In Transit').length || 0
    const completedCount = data?.filter(t => t.status === 'Completed').length || 0
    const rejectedCount = data?.filter(t => t.status === 'Rejected').length || 0
    const cancelledCount = data?.filter(t => t.status === 'Cancelled').length || 0

    // Group by route (from -> to)
    const byRoute: any = {}
    data?.forEach(transfer => {
      const routeKey = `${transfer.from_location_id}_${transfer.to_location_id}`
      if (!byRoute[routeKey]) {
        byRoute[routeKey] = { count: 0, totalQuantity: 0 }
      }
      byRoute[routeKey].count++
      byRoute[routeKey].totalQuantity += parseFloat(transfer.quantity || 0)
    })

    return c.json({
      success: true,
      data: {
        totalTransfers,
        byStatus: {
          pending: pendingCount,
          inTransit: inTransitCount,
          completed: completedCount,
          rejected: rejectedCount,
          cancelled: cancelledCount
        },
        byRoute
      }
    })
  } catch (error) {
    console.error('Error fetching transfer stats:', error)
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
