// Reports & Export API Module - Week 6
// Handles data export and report generation

import { Hono } from 'npm:hono'
import { createClient } from 'npm:@supabase/supabase-js@2'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

export const reportsApp = new Hono()

// ============================================================================
// REPORTS & EXPORT API
// ============================================================================

// Export inventory to CSV
reportsApp.get('/export/inventory', async (c) => {
  try {
    const locationId = c.req.query('location_id')

    // Get all products with inventory
    const { data: products, error } = await supabase
      .from('products')
      .select(`
        *,
        category:categories(name),
        inventory:inventory(
          location_id,
          quantity,
          location:locations(name, code)
        )
      `)
      .eq('is_active', true)
      .order('name')

    if (error) throw error

    // Build CSV
    const headers = [
      'Product Name',
      'Category',
      'Gender',
      'Unit',
      'WAC',
      'Reorder Level',
      'Warehouse',
      'Store',
      'Lab',
      'Lekki',
      'Total Stock',
      'Total Value'
    ]

    const rows = products?.map(product => {
      const inventory = product.inventory || []
      const warehouse = inventory.find((i: any) => i.location?.code === 'WH')?.quantity || 0
      const store = inventory.find((i: any) => i.location?.code === 'ST')?.quantity || 0
      const lab = inventory.find((i: any) => i.location?.code === 'LAB')?.quantity || 0
      const lekki = inventory.find((i: any) => i.location?.code === 'LEK')?.quantity || 0
      const totalStock = warehouse + store + lab + lekki
      const totalValue = totalStock * (product.wac || 0)

      return [
        product.name,
        product.category?.name || '',
        product.gender || '',
        product.unit,
        product.wac || 0,
        product.reorder_level || 0,
        warehouse,
        store,
        lab,
        lekki,
        totalStock,
        totalValue.toFixed(2)
      ]
    }) || []

    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="inventory-${new Date().toISOString().split('T')[0]}.csv"`
      }
    })
  } catch (error) {
    console.error('Error exporting inventory:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Export purchases to CSV
reportsApp.get('/export/purchases', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const locationId = c.req.query('location_id')

    let query = supabase
      .from('purchases')
      .select(`
        *,
        product:products(name, unit),
        location:locations(name)
      `)
      .order('purchase_date', { ascending: false })

    if (startDate) query = query.gte('purchase_date', startDate)
    if (endDate) query = query.lte('purchase_date', endDate)
    if (locationId) query = query.eq('location_id', locationId)

    const { data: purchases, error } = await query

    if (error) throw error

    const headers = [
      'Date',
      'Product',
      'Location',
      'Quantity',
      'Unit',
      'Unit Cost',
      'Total Cost',
      'Supplier',
      'Reference Number',
      'Notes'
    ]

    const rows = purchases?.map(purchase => [
      purchase.purchase_date,
      purchase.product?.name || '',
      purchase.location?.name || '',
      purchase.quantity,
      purchase.product?.unit || '',
      purchase.unit_cost,
      (purchase.quantity * purchase.unit_cost).toFixed(2),
      purchase.supplier || '',
      purchase.reference_number || '',
      purchase.notes || ''
    ]) || []

    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="purchases-${new Date().toISOString().split('T')[0]}.csv"`
      }
    })
  } catch (error) {
    console.error('Error exporting purchases:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Export sales to CSV
reportsApp.get('/export/sales', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const locationId = c.req.query('location_id')

    let query = supabase
      .from('sales')
      .select(`
        *,
        location:locations(name),
        items:sale_items(
          quantity,
          unit_price,
          discount,
          total,
          product:products(name, unit)
        )
      `)
      .order('sale_date', { ascending: false })

    if (startDate) query = query.gte('sale_date', startDate)
    if (endDate) query = query.lte('sale_date', endDate)
    if (locationId) query = query.eq('location_id', locationId)

    const { data: sales, error } = await query

    if (error) throw error

    const headers = [
      'Date',
      'Customer Name',
      'Customer Email',
      'Customer Phone',
      'Location',
      'Products',
      'Subtotal',
      'Discount',
      'Total Amount',
      'Payment Status',
      'Payment Method',
      'Zoho Invoice ID',
      'Notes'
    ]

    const rows = sales?.map(sale => {
      const products = (sale.items || [])
        .map((item: any) => `${item.product?.name} (${item.quantity})`)
        .join('; ')

      return [
        sale.sale_date,
        sale.customer_name,
        sale.customer_email || '',
        sale.customer_phone || '',
        sale.location?.name || '',
        products,
        sale.subtotal,
        sale.discount,
        sale.total_amount,
        sale.payment_status,
        sale.payment_method || '',
        sale.zoho_invoice_id || '',
        sale.notes || ''
      ]
    }) || []

    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="sales-${new Date().toISOString().split('T')[0]}.csv"`
      }
    })
  } catch (error) {
    console.error('Error exporting sales:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Export transfers to CSV
reportsApp.get('/export/transfers', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const status = c.req.query('status')

    let query = supabase
      .from('transfers')
      .select(`
        *,
        product:products(name, unit),
        from_location:from_location_id(name),
        to_location:to_location_id(name)
      `)
      .order('created_at', { ascending: false })

    if (startDate) query = query.gte('created_at', startDate)
    if (endDate) query = query.lte('created_at', endDate)
    if (status) query = query.eq('status', status)

    const { data: transfers, error } = await query

    if (error) throw error

    const headers = [
      'Created Date',
      'Product',
      'From Location',
      'To Location',
      'Quantity',
      'Unit',
      'Status',
      'Approved Date',
      'Completed Date',
      'Notes'
    ]

    const rows = transfers?.map(transfer => [
      new Date(transfer.created_at).toISOString().split('T')[0],
      transfer.product?.name || '',
      transfer.from_location?.name || '',
      transfer.to_location?.name || '',
      transfer.quantity,
      transfer.product?.unit || '',
      transfer.status,
      transfer.approved_at ? new Date(transfer.approved_at).toISOString().split('T')[0] : '',
      transfer.completed_at ? new Date(transfer.completed_at).toISOString().split('T')[0] : '',
      transfer.notes || ''
    ]) || []

    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="transfers-${new Date().toISOString().split('T')[0]}.csv"`
      }
    })
  } catch (error) {
    console.error('Error exporting transfers:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Export dispensing to CSV
reportsApp.get('/export/dispensing', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const locationId = c.req.query('location_id')

    let query = supabase
      .from('dispensing')
      .select(`
        *,
        bulk_product:bulk_product_id(name, unit),
        bottle_product:bottle_product_id(name, unit),
        location:locations(name)
      `)
      .order('dispense_date', { ascending: false })

    if (startDate) query = query.gte('dispense_date', startDate)
    if (endDate) query = query.lte('dispense_date', endDate)
    if (locationId) query = query.eq('location_id', locationId)

    const { data: dispensing, error } = await query

    if (error) throw error

    const headers = [
      'Date',
      'Bulk Product',
      'Bottle Product',
      'Location',
      'Bulk Used (KG)',
      'Bottles Produced',
      'Fill Size (ML)',
      'Wastage (KG)',
      'Batch Number',
      'Notes'
    ]

    const rows = dispensing?.map(record => [
      record.dispense_date,
      record.bulk_product?.name || '',
      record.bottle_product?.name || '',
      record.location?.name || '',
      record.bulk_quantity_used,
      record.bottles_produced,
      record.fill_size_ml || '',
      record.wastage || 0,
      record.batch_number || '',
      record.notes || ''
    ]) || []

    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="dispensing-${new Date().toISOString().split('T')[0]}.csv"`
      }
    })
  } catch (error) {
    console.error('Error exporting dispensing:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Export adjustments to CSV
reportsApp.get('/export/adjustments', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    const locationId = c.req.query('location_id')
    const adjustmentType = c.req.query('adjustment_type')

    let query = supabase
      .from('adjustments')
      .select(`
        *,
        product:products(name, unit),
        location:locations(name)
      `)
      .order('adjustment_date', { ascending: false })

    if (startDate) query = query.gte('adjustment_date', startDate)
    if (endDate) query = query.lte('adjustment_date', endDate)
    if (locationId) query = query.eq('location_id', locationId)
    if (adjustmentType) query = query.eq('adjustment_type', adjustmentType)

    const { data: adjustments, error } = await query

    if (error) throw error

    const headers = [
      'Date',
      'Type',
      'Product',
      'Location',
      'Quantity Before',
      'Quantity After',
      'Change',
      'Unit',
      'Reason',
      'Reference Number',
      'Created By',
      'Notes'
    ]

    const rows = adjustments?.map(adj => [
      adj.adjustment_date,
      adj.adjustment_type,
      adj.product?.name || '',
      adj.location?.name || '',
      adj.quantity_before,
      adj.quantity_after,
      adj.quantity_change,
      adj.product?.unit || '',
      adj.reason,
      adj.reference_number || '',
      adj.created_by,
      adj.notes || ''
    ]) || []

    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="adjustments-${new Date().toISOString().split('T')[0]}.csv"`
      }
    })
  } catch (error) {
    console.error('Error exporting adjustments:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Generate inventory valuation report
reportsApp.get('/report/valuation', async (c) => {
  try {
    const locationId = c.req.query('location_id')

    // Get all products with inventory
    const { data: products, error } = await supabase
      .from('products')
      .select(`
        *,
        category:categories(name),
        inventory:inventory(
          location_id,
          quantity,
          location:locations(name, code)
        )
      `)
      .eq('is_active', true)
      .order('name')

    if (error) throw error

    // Calculate valuation
    const valuationData = products?.map(product => {
      const inventory = product.inventory || []
      
      let locationQty = 0
      let locationName = 'All Locations'

      if (locationId) {
        const locInv = inventory.find((i: any) => i.location_id === locationId)
        locationQty = locInv?.quantity || 0
        locationName = locInv?.location?.name || ''
      } else {
        locationQty = inventory.reduce((sum: number, i: any) => sum + (i.quantity || 0), 0)
      }

      return {
        productName: product.name,
        category: product.category?.name || '',
        unit: product.unit,
        quantity: locationQty,
        wac: product.wac || 0,
        value: locationQty * (product.wac || 0)
      }
    }) || []

    const totalValue = valuationData.reduce((sum, item) => sum + item.value, 0)
    const totalItems = valuationData.length
    const byCategory: any = {}

    valuationData.forEach(item => {
      if (!byCategory[item.category]) {
        byCategory[item.category] = { items: 0, value: 0 }
      }
      byCategory[item.category].items++
      byCategory[item.category].value += item.value
    })

    return c.json({
      success: true,
      data: {
        summary: {
          totalValue,
          totalItems,
          byCategory
        },
        details: valuationData
      }
    })
  } catch (error) {
    console.error('Error generating valuation report:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Generate profit/loss report
reportsApp.get('/report/profit-loss', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')

    // Get sales with items
    let salesQuery = supabase
      .from('sales')
      .select(`
        *,
        items:sale_items(
          quantity,
          unit_price,
          total,
          product:products(wac)
        )
      `)
      .neq('payment_status', 'Cancelled')

    if (startDate) salesQuery = salesQuery.gte('sale_date', startDate)
    if (endDate) salesQuery = salesQuery.lte('sale_date', endDate)

    const { data: sales, error: salesError } = await salesQuery

    if (salesError) throw salesError

    // Calculate revenue and cost
    let totalRevenue = 0
    let totalCost = 0

    sales?.forEach(sale => {
      totalRevenue += sale.total_amount || 0

      sale.items?.forEach((item: any) => {
        const cost = (item.product?.wac || 0) * (item.quantity || 0)
        totalCost += cost
      })
    })

    const grossProfit = totalRevenue - totalCost
    const profitMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0

    return c.json({
      success: true,
      data: {
        totalRevenue,
        totalCost,
        grossProfit,
        profitMargin,
        salesCount: sales?.length || 0
      }
    })
  } catch (error) {
    console.error('Error generating profit/loss report:', error)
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
  }
}
