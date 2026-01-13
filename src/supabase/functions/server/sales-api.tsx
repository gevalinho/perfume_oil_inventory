// Sales API Module - Week 4
// Handles customer sales recording and inventory updates

import { Hono } from 'npm:hono'
import { createClient } from 'npm:@supabase/supabase-js@2'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

export const salesApp = new Hono()

// ============================================================================
// SALES API
// ============================================================================

// Get all sales with filters
salesApp.get('/', async (c) => {
  try {
    const locationId = c.req.query('location_id')
    const customerId = c.req.query('customer_id')
    const paymentStatus = c.req.query('payment_status')
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const limit = parseInt(c.req.query('limit') || '50')
    const offset = parseInt(c.req.query('offset') || '0')

    let query = supabase
      .from('sales')
      .select(`
        *,
        location:locations(id, name, code)
      `)
      .order('sale_date', { ascending: false })
      .order('created_at', { ascending: false })

    // Apply filters
    if (locationId) query = query.eq('location_id', locationId)
    if (customerId) query = query.eq('customer_id', customerId)
    if (paymentStatus) query = query.eq('payment_status', paymentStatus)
    if (startDate) query = query.gte('sale_date', startDate)
    if (endDate) query = query.lte('sale_date', endDate)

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
    console.error('Error fetching sales:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get single sale with items
salesApp.get('/:id', async (c) => {
  try {
    const id = c.req.param('id')

    const { data: sale, error: saleError } = await supabase
      .from('sales')
      .select(`
        *,
        location:locations(id, name, code)
      `)
      .eq('id', id)
      .single()

    if (saleError) throw saleError

    // Get sale items
    const { data: items, error: itemsError } = await supabase
      .from('sale_items')
      .select(`
        *,
        product:products(id, name, unit, wac)
      `)
      .eq('sale_id', id)

    if (itemsError) throw itemsError

    return c.json({
      success: true,
      data: {
        ...sale,
        items: items || []
      }
    })
  } catch (error) {
    console.error('Error fetching sale:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Create new sale
salesApp.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const {
      locationId,
      customerName,
      customerEmail,
      customerPhone,
      saleDate,
      paymentStatus,
      paymentMethod,
      zohoInvoiceId,
      notes,
      items // Array of { productId, quantity, unitPrice, discount }
    } = body

    // Validation
    if (!locationId) {
      return c.json({ success: false, error: 'Location is required' }, 400)
    }

    if (!customerName) {
      return c.json({ success: false, error: 'Customer name is required' }, 400)
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return c.json({ success: false, error: 'At least one item is required' }, 400)
    }

    // Validate all items
    for (const item of items) {
      if (!item.productId || !item.quantity || item.quantity <= 0 || !item.unitPrice || item.unitPrice < 0) {
        return c.json({
          success: false,
          error: 'Each item must have valid productId, quantity, and unitPrice'
        }, 400)
      }
    }

    // Get user email
    const authHeader = c.req.header('Authorization')
    const token = authHeader?.split(' ')[1]
    let userEmail = 'system'

    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token)
      if (user) userEmail = user.email || 'system'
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

    // Calculate totals
    let subtotal = 0
    let totalDiscount = 0
    const enrichedItems = []

    for (const item of items) {
      const itemSubtotal = parseFloat(item.quantity) * parseFloat(item.unitPrice)
      const itemDiscount = parseFloat(item.discount || 0)
      const itemTotal = itemSubtotal - itemDiscount

      subtotal += itemSubtotal
      totalDiscount += itemDiscount

      // Get product details for validation and cost calculation
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('id, name, unit, wac')
        .eq('id', item.productId)
        .single()

      if (productError || !product) {
        return c.json({
          success: false,
          error: `Product not found: ${item.productId}`
        }, 404)
      }

      // Check inventory availability
      const { data: inventory } = await supabase
        .from('inventory')
        .select('quantity')
        .eq('product_id', item.productId)
        .eq('location_id', locationId)
        .single()

      const availableQty = parseFloat(inventory?.quantity || 0)
      if (availableQty < parseFloat(item.quantity)) {
        return c.json({
          success: false,
          error: `Insufficient stock for ${product.name}. Available: ${availableQty}, Required: ${item.quantity}`
        }, 400)
      }

      enrichedItems.push({
        ...item,
        product,
        itemSubtotal,
        itemDiscount,
        itemTotal,
        cost: parseFloat(product.wac || 0) * parseFloat(item.quantity),
        profit: itemTotal - (parseFloat(product.wac || 0) * parseFloat(item.quantity))
      })
    }

    const totalAmount = subtotal - totalDiscount

    // Get or create customer
    let customerId = body.customerId

    if (!customerId && customerEmail) {
      // Try to find existing customer by email
      const { data: existingCustomer } = await supabase
        .from('customers')
        .select('id')
        .eq('email', customerEmail)
        .single()

      if (existingCustomer) {
        customerId = existingCustomer.id
      }
    }

    if (!customerId) {
      // Create new customer
      const { data: newCustomer, error: customerError } = await supabase
        .from('customers')
        .insert([{
          name: customerName,
          email: customerEmail || null,
          phone: customerPhone || null
        }])
        .select()
        .single()

      if (customerError) {
        console.error('Error creating customer:', customerError)
        // Continue without customer ID - not critical
      } else {
        customerId = newCustomer.id
      }
    }

    // Create sale record
    const { data: sale, error: saleError } = await supabase
      .from('sales')
      .insert([{
        location_id: locationId,
        customer_id: customerId || null,
        customer_name: customerName,
        customer_email: customerEmail || null,
        customer_phone: customerPhone || null,
        sale_date: saleDate || new Date().toISOString().split('T')[0],
        subtotal: parseFloat(subtotal.toFixed(2)),
        discount: parseFloat(totalDiscount.toFixed(2)),
        total_amount: parseFloat(totalAmount.toFixed(2)),
        payment_status: paymentStatus || 'Pending',
        payment_method: paymentMethod || null,
        zoho_invoice_id: zohoInvoiceId || null,
        notes: notes || null,
        created_by: userEmail
      }])
      .select()
      .single()

    if (saleError) throw saleError

    // Create sale items and update inventory
    for (const item of enrichedItems) {
      // Create sale item
      await supabase
        .from('sale_items')
        .insert([{
          sale_id: sale.id,
          product_id: item.productId,
          quantity: parseFloat(item.quantity),
          unit_price: parseFloat(item.unitPrice),
          discount: parseFloat(item.discount || 0),
          subtotal: parseFloat(item.itemSubtotal.toFixed(2)),
          total: parseFloat(item.itemTotal.toFixed(2))
        }])

      // Update inventory - decrease stock
      const { data: currentInventory } = await supabase
        .from('inventory')
        .select('quantity')
        .eq('product_id', item.productId)
        .eq('location_id', locationId)
        .single()

      const currentQty = parseFloat(currentInventory?.quantity || 0)
      const newQty = currentQty - parseFloat(item.quantity)

      await supabase
        .from('inventory')
        .update({
          quantity: newQty,
          last_updated: new Date().toISOString()
        })
        .eq('product_id', item.productId)
        .eq('location_id', locationId)
    }

    // Log activity
    await logActivity(
      userEmail,
      'SALE',
      'sale',
      sale.id,
      `Recorded sale of ${items.length} item(s) to ${customerName} at ${location.name} - Total: ₦${totalAmount.toFixed(2)}`,
      {
        saleId: sale.id,
        locationId,
        locationName: location.name,
        customerName,
        totalAmount,
        itemCount: items.length,
        paymentStatus
      }
    )

    // Return sale with items
    return c.json({
      success: true,
      data: {
        ...sale,
        items: enrichedItems,
        location
      },
      message: 'Sale recorded successfully. Inventory updated.'
    })
  } catch (error) {
    console.error('Error creating sale:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Update sale (limited - payment status, notes, Zoho ID)
salesApp.put('/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const body = await c.req.json()
    const { paymentStatus, paymentMethod, zohoInvoiceId, notes } = body

    // Get user email
    const authHeader = c.req.header('Authorization')
    const token = authHeader?.split(' ')[1]
    let userEmail = 'system'

    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token)
      if (user) userEmail = user.email || 'system'
    }

    const updateData: any = {}
    if (paymentStatus) updateData.payment_status = paymentStatus
    if (paymentMethod) updateData.payment_method = paymentMethod
    if (zohoInvoiceId !== undefined) updateData.zoho_invoice_id = zohoInvoiceId
    if (notes !== undefined) updateData.notes = notes

    const { data, error } = await supabase
      .from('sales')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    await logActivity(
      userEmail,
      'UPDATE',
      'sale',
      id,
      'Updated sale details'
    )

    return c.json({ success: true, data })
  } catch (error) {
    console.error('Error updating sale:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Delete sale (soft delete - mark as cancelled, restore inventory)
salesApp.delete('/:id', async (c) => {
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

    // Get sale details
    const { data: sale, error: saleError } = await supabase
      .from('sales')
      .select('*, location_id')
      .eq('id', id)
      .single()

    if (saleError || !sale) {
      return c.json({ success: false, error: 'Sale not found' }, 404)
    }

    // Get sale items
    const { data: items } = await supabase
      .from('sale_items')
      .select('product_id, quantity')
      .eq('sale_id', id)

    // Restore inventory for each item
    if (items) {
      for (const item of items) {
        const { data: currentInventory } = await supabase
          .from('inventory')
          .select('quantity')
          .eq('product_id', item.product_id)
          .eq('location_id', sale.location_id)
          .single()

        const currentQty = parseFloat(currentInventory?.quantity || 0)
        const newQty = currentQty + parseFloat(item.quantity)

        await supabase
          .from('inventory')
          .upsert({
            product_id: item.product_id,
            location_id: sale.location_id,
            quantity: newQty,
            last_updated: new Date().toISOString()
          }, {
            onConflict: 'product_id,location_id'
          })
      }
    }

    // Mark sale as cancelled
    const cancellationNote = sale.notes ? `${sale.notes}\n[CANCELLED - Inventory restored]` : '[CANCELLED - Inventory restored]'
    
    await supabase
      .from('sales')
      .update({
        payment_status: 'Cancelled',
        notes: cancellationNote
      })
      .eq('id', id)

    await logActivity(
      userEmail,
      'DELETE',
      'sale',
      id,
      'Cancelled sale and restored inventory'
    )

    return c.json({
      success: true,
      message: 'Sale cancelled and inventory restored'
    })
  } catch (error) {
    console.error('Error cancelling sale:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get sales statistics
salesApp.get('/stats/summary', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const locationId = c.req.query('location_id')

    let query = supabase
      .from('sales')
      .select('total_amount, payment_status, sale_date, location_id')
      .neq('payment_status', 'Cancelled')

    if (startDate) query = query.gte('sale_date', startDate)
    if (endDate) query = query.lte('sale_date', endDate)
    if (locationId) query = query.eq('location_id', locationId)

    const { data, error } = await query

    if (error) throw error

    // Calculate statistics
    const totalSales = data?.length || 0
    const totalRevenue = data?.reduce((sum, s) => sum + parseFloat(s.total_amount || 0), 0) || 0
    const paidSales = data?.filter(s => s.payment_status === 'Paid').length || 0
    const paidRevenue = data?.filter(s => s.payment_status === 'Paid')
      .reduce((sum, s) => sum + parseFloat(s.total_amount || 0), 0) || 0
    const pendingRevenue = data?.filter(s => s.payment_status === 'Pending')
      .reduce((sum, s) => sum + parseFloat(s.total_amount || 0), 0) || 0

    // Group by location
    const byLocation: any = {}
    data?.forEach(sale => {
      const locId = sale.location_id
      if (!byLocation[locId]) {
        byLocation[locId] = { count: 0, revenue: 0 }
      }
      byLocation[locId].count++
      byLocation[locId].revenue += parseFloat(sale.total_amount || 0)
    })

    // Group by date
    const byDate: any = {}
    data?.forEach(sale => {
      const date = sale.sale_date
      if (!byDate[date]) {
        byDate[date] = { count: 0, revenue: 0 }
      }
      byDate[date].count++
      byDate[date].revenue += parseFloat(sale.total_amount || 0)
    })

    return c.json({
      success: true,
      data: {
        totalSales,
        totalRevenue,
        averageOrderValue: totalSales > 0 ? totalRevenue / totalSales : 0,
        paidSales,
        paidRevenue,
        pendingRevenue,
        byLocation,
        byDate
      }
    })
  } catch (error) {
    console.error('Error fetching sales stats:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get top customers
salesApp.get('/customers/top', async (c) => {
  try {
    const limit = parseInt(c.req.query('limit') || '10')

    const { data, error } = await supabase
      .from('sales')
      .select('customer_name, customer_email, total_amount')
      .neq('payment_status', 'Cancelled')
      .order('total_amount', { ascending: false })
      .limit(limit * 3) // Get more for deduplication

    if (error) throw error

    // Group by customer
    const customerMap: any = {}
    data?.forEach(sale => {
      const key = sale.customer_email || sale.customer_name
      if (!customerMap[key]) {
        customerMap[key] = {
          name: sale.customer_name,
          email: sale.customer_email,
          totalPurchases: 0,
          orderCount: 0
        }
      }
      customerMap[key].totalPurchases += parseFloat(sale.total_amount || 0)
      customerMap[key].orderCount++
    })

    // Convert to array and sort
    const customers = Object.values(customerMap)
      .sort((a: any, b: any) => b.totalPurchases - a.totalPurchases)
      .slice(0, limit)

    return c.json({ success: true, data: customers })
  } catch (error) {
    console.error('Error fetching top customers:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get recent customers (for autocomplete)
salesApp.get('/customers/recent', async (c) => {
  try {
    const limit = parseInt(c.req.query('limit') || '20')

    const { data, error } = await supabase
      .from('sales')
      .select('customer_name, customer_email, customer_phone')
      .not('customer_name', 'is', null)
      .order('created_at', { ascending: false })
      .limit(limit * 3)

    if (error) throw error

    // Deduplicate by email or name
    const seen = new Set()
    const unique: any[] = []

    data?.forEach(sale => {
      const key = sale.customer_email || sale.customer_name
      if (!seen.has(key)) {
        seen.add(key)
        unique.push({
          name: sale.customer_name,
          email: sale.customer_email,
          phone: sale.customer_phone
        })
      }
    })

    return c.json({ success: true, data: unique.slice(0, limit) })
  } catch (error) {
    console.error('Error fetching recent customers:', error)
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
