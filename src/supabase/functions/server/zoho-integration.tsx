/**
 * ZOHO BOOKS INTEGRATION
 * 
 * Automatically syncs sales from Zoho Books to inventory system
 * When invoices are created/paid in Zoho, stock is deducted automatically
 */

import { Hono } from 'npm:hono'
import { createClient } from 'jsr:@supabase/supabase-js@2'

const app = new Hono()

// Version identifier to verify code is updated
const ZOHO_INTEGRATION_VERSION = '3.0.0-correct-api-domain'
const LAST_UPDATED = '2025-01-13T13:00:00Z'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
)

// ==========================================
// OAUTH2 TOKEN MANAGEMENT
// ==========================================

/**
 * Version endpoint - Check if code is updated
 */
app.get('/version', (c) => {
  return c.json({
    version: ZOHO_INTEGRATION_VERSION,
    last_updated: LAST_UPDATED,
    api_domain: 'www.zohoapis.com/books/v3',
    status: 'active'
  })
})

/**
 * Get a valid Zoho access token using refresh token
 * Access tokens expire after 1 hour, so we refresh them on each request
 */
async function getZohoAccessToken(): Promise<string> {
  const clientId = Deno.env.get('ZOHO_CLIENT_ID')
  const clientSecret = Deno.env.get('ZOHO_CLIENT_SECRET')
  const refreshToken = Deno.env.get('ZOHO_REFRESH_TOKEN')

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error('Zoho OAuth credentials not configured. Please set ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, and ZOHO_REFRESH_TOKEN')
  }

  console.log('🔄 Refreshing Zoho access token...')
  console.log('   Client ID:', clientId?.substring(0, 10) + '...')
  console.log('   Refresh Token:', refreshToken?.substring(0, 20) + '...')

  try {
    // Zoho token endpoint (might vary by region)
    // Use .com for most regions, or .eu/.in/.com.au/.com.cn for specific regions
    const tokenUrl = 'https://accounts.zoho.com/oauth/v2/token'
    
    // Create form data
    const params = new URLSearchParams({
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token'
    })

    console.log('📤 Sending token refresh request to:', tokenUrl)

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString()
    })

    const responseText = await response.text()
    console.log('📥 Zoho response status:', response.status)
    console.log('📥 Zoho response body:', responseText)

    if (!response.ok) {
      console.error('❌ Zoho token refresh failed with status:', response.status)
      console.error('❌ Response:', responseText)
      throw new Error(`Zoho API error: ${response.status} - ${responseText}`)
    }

    let data
    try {
      data = JSON.parse(responseText)
    } catch (parseError) {
      console.error('❌ Failed to parse Zoho response as JSON:', responseText)
      throw new Error(`Invalid JSON response from Zoho: ${responseText}`)
    }

    console.log('📊 Parsed response:', JSON.stringify(data, null, 2))

    if (data.error) {
      console.error('❌ Zoho returned error:', data.error)
      throw new Error(`Zoho OAuth error: ${data.error}`)
    }

    if (!data.access_token) {
      console.error('❌ No access_token in response. Full response:', data)
      throw new Error(`Zoho token refresh failed: missing access_token. Response: ${JSON.stringify(data)}`)
    }

    console.log('✅ Access token refreshed successfully')
    console.log('   Token expires in:', data.expires_in, 'seconds')
    return data.access_token

  } catch (error) {
    console.error('❌ Error refreshing Zoho token:', error)
    console.error('   Error type:', error.constructor.name)
    console.error('   Error message:', error.message)
    throw new Error(`Failed to refresh Zoho access token: ${error.message}`)
  }
}

// ==========================================
// ZOHO WEBHOOK HANDLER
// ==========================================

/**
 * Webhook endpoint that Zoho Books calls when invoices are created/paid
 * 
 * Setup in Zoho Books:
 * 1. Settings → Webhooks → Create Webhook
 * 2. URL: https://your-project.supabase.co/functions/v1/make-server-a1b58019/zoho/webhook
 * 3. Events: invoice.created, invoice.paid
 * 4. Save webhook secret for verification
 */
app.post('/webhook', async (c) => {
  try {
    console.log('📥 Received Zoho Books webhook')

    // Get webhook data
    const payload = await c.req.json()
    const signature = c.req.header('X-Zoho-Signature') || ''
    
    // Verify webhook signature (security)
    const isValid = await verifyZohoSignature(payload, signature)
    if (!isValid) {
      console.error('❌ Invalid webhook signature')
      return c.json({ error: 'Invalid signature' }, 401)
    }

    // Extract event data
    const { event_type, data } = payload
    console.log(`📋 Event type: ${event_type}`)

    // Process based on event type
    if (event_type === 'invoice.created' || event_type === 'invoice.paid') {
      const invoice = data.invoice || data
      await processInvoice(invoice, event_type)
    } else {
      console.log(`⚠️ Unhandled event type: ${event_type}`)
    }

    return c.json({ 
      success: true, 
      message: 'Webhook processed successfully' 
    })

  } catch (error) {
    console.error('❌ Error processing Zoho webhook:', error)
    return c.json({ 
      error: 'Failed to process webhook',
      details: error.message 
    }, 500)
  }
})

// ==========================================
// PROCESS INVOICE & DEDUCT STOCK
// ==========================================

async function processInvoice(invoice: any, eventType: string) {
  try {
    const detailedInvoice = await ensureInvoiceDetails(invoice)
    console.log(`🧾 Processing invoice: ${detailedInvoice.invoice_number}`)

    // Check if already processed (prevent duplicate deductions)
    const { data: existing } = await supabase
      .from('zoho_sync_log')
      .select('id')
      .eq('zoho_invoice_id', detailedInvoice.invoice_id)
      .eq('event_type', eventType)
      .single()

    if (existing) {
      console.log('⚠️ Invoice already processed, skipping')
      return
    }

    // Extract line items (products sold)
    const lineItems = detailedInvoice.line_items || []
    console.log(`📦 Processing ${lineItems.length} line items`)

    const stockDeductions = []
    const errors = []

    // Process each line item
    for (const item of lineItems) {
      try {
        // Map Zoho item to our inventory product
        const mapping = await getProductMapping(item.item_id, item.sku)
        
        if (!mapping) {
          errors.push({
            item_id: item.item_id,
            item_name: item.name,
            error: 'Product not mapped in inventory system'
          })
          continue
        }

        // Deduct stock from inventory
        const inferredVolume = mapping.volume_per_unit || inferVolumeFromLineItem(item)
        const deduction = await deductStock({
          productId: mapping.inventory_product_id,
          locationId: mapping.location_id || await getDefaultLocation(),
          quantity: item.quantity,
          deductionMultiplier: inferredVolume,
          deductionUnit: mapping.volume_unit || 'ml',
          invoiceNumber: detailedInvoice.invoice_number,
          zohoInvoiceId: detailedInvoice.invoice_id,
          zohoItemId: item.item_id,
          customerName: detailedInvoice.customer_name,
          itemName: item.name,
          rate: item.rate,
          eventType: eventType
        })

        stockDeductions.push(deduction)
        console.log(`✅ Deducted ${item.quantity} of ${item.name}`)

      } catch (itemError) {
        console.error(`❌ Error processing item ${item.item_id}:`, itemError)
        errors.push({
          item_id: item.item_id,
          item_name: item.name,
          error: itemError.message
        })
      }
    }

    // Log sync to database
    await logZohoSync({
      zoho_invoice_id: detailedInvoice.invoice_id,
      invoice_number: detailedInvoice.invoice_number,
      customer_name: detailedInvoice.customer_name,
      total_amount: detailedInvoice.total,
      event_type: eventType,
      items_count: lineItems.length,
      items_synced: stockDeductions.length,
      errors: errors.length > 0 ? errors : null,
      synced_at: new Date().toISOString(),
      // Add detailed items breakdown for better UX
      items_details: lineItems.map(item => {
        const deduction = stockDeductions.find(d => d.zoho_item_id === item.item_id)
        const error = errors.find(e => e.item_id === item.item_id)
        return {
          zoho_item_id: item.item_id,
          zoho_item_name: item.name,
          zoho_sku: item.sku,
          quantity: item.quantity,
          deduction_quantity: deduction?.deduction_quantity || null,
          deduction_unit: deduction?.deduction_unit || null,
          rate: item.rate,
          total: item.quantity * item.rate,
          status: deduction ? 'synced' : 'failed',
          inventory_product_name: deduction?.product_name || null,
          location: deduction?.location_id || null,
          stock_before: deduction?.stock_before || null,
          stock_after: deduction?.stock_after || null,
          error_message: error?.error || null
        }
      })
    })

    // Send notification if there were errors
    if (errors.length > 0) {
      await sendSyncErrorNotification(detailedInvoice, errors)
    }

    console.log(`🎉 Invoice processed: ${stockDeductions.length} items synced, ${errors.length} errors`)

  } catch (error) {
    console.error('❌ Error processing invoice:', error)
    throw error
  }
}

async function ensureInvoiceDetails(invoice: any) {
  if (Array.isArray(invoice.line_items) && invoice.line_items.length > 0) {
    return invoice
  }

  if (!invoice.invoice_id) {
    return invoice
  }

  console.log(`🔎 Fetching invoice details for ${invoice.invoice_id}`)
  const accessToken = await getZohoAccessToken()
  const organizationId = Deno.env.get('ZOHO_ORGANIZATION_ID')

  if (!organizationId) {
    throw new Error('Zoho API credentials not configured')
  }

  const response = await fetch(
    `https://www.zohoapis.com/books/v3/invoices/${invoice.invoice_id}?organization_id=${organizationId}`,
    {
      headers: {
        'Authorization': `Zoho-oauthtoken ${accessToken}`,
        'Content-Type': 'application/json'
      }
    }
  )

  if (!response.ok) {
    const errorBody = await response.text()
    throw new Error(`Zoho invoice details error: ${response.status} - ${errorBody}`)
  }

  const data = await response.json()
  return data.invoice || invoice
}

// ==========================================
// STOCK DEDUCTION
// ==========================================

async function deductStock(params: {
  productId: string
  locationId: string
  quantity: number
  deductionMultiplier: number
  deductionUnit: string
  invoiceNumber: string
  zohoInvoiceId: string
  zohoItemId: string
  customerName: string
  itemName: string
  rate: number
  eventType: string
}) {
  const {
    productId,
    locationId,
    quantity,
    deductionMultiplier,
    deductionUnit,
    invoiceNumber,
    zohoInvoiceId,
    zohoItemId,
    customerName,
    itemName,
    rate,
    eventType
  } = params

  const normalizedQuantity = Number(quantity) || 0
  const normalizedMultiplier = Number(deductionMultiplier) || 1
  const deductionQuantity = normalizedQuantity * normalizedMultiplier

  // Get current stock level before deduction
  const { data: stockUpdate, error: stockError } = await supabase
    .from('stock_levels')
    .select('quantity_on_hand, product_id, location_id')
    .eq('product_id', productId)
    .eq('location_id', locationId)
    .single()

  const stockBefore = stockUpdate?.quantity_on_hand || 0

  // Create sale transaction in inventory system
  const sale = {
    product_id: productId,
    location_id: locationId,
    quantity: deductionQuantity,
    unit_price: rate,
    total_amount: normalizedQuantity * rate,
    customer_name: customerName,
    reference_number: invoiceNumber,
    zoho_invoice_id: zohoInvoiceId,
    zoho_item_id: zohoItemId,
    notes: `Auto-synced from Zoho Books (${eventType}). Deducted ${deductionQuantity} ${deductionUnit} from mapping.`,
    sale_date: new Date().toISOString(),
    transaction_date: new Date().toISOString(), // For compatibility
    created_at: new Date().toISOString(),
    created_by: 'zoho_integration',
    is_synced: true
  }

  // Insert sale transaction
  const { data: saleRecord, error: saleError } = await supabase
    .from('sales')
    .insert(sale)
    .select()
    .single()

  if (saleError) {
    throw new Error(`Failed to create sale record: ${saleError.message}`)
  }

  const stockAfter = stockBefore - deductionQuantity

  if (stockError || !stockUpdate) {
    // Stock level doesn't exist, create it
    await supabase
      .from('stock_levels')
      .insert({
        product_id: productId,
        location_id: locationId,
        quantity_on_hand: stockAfter,
        reorder_level: 10,
        reorder_quantity: 50
      })
  } else {
    // Update existing stock level
    await supabase
      .from('stock_levels')
      .update({ 
        quantity_on_hand: stockAfter,
        updated_at: new Date().toISOString()
      })
      .eq('product_id', productId)
      .eq('location_id', locationId)

    // Check for low stock alert
    if (stockAfter <= 0) {
      console.log(`⚠️ LOW STOCK ALERT: ${itemName} is now ${stockAfter}`)
      await createLowStockAlert(productId, locationId, stockAfter)
    }
  }

  return {
    sale_id: saleRecord.id,
    product_id: productId,
    product_name: itemName,
    location_id: locationId,
    quantity: normalizedQuantity,
    deduction_quantity: deductionQuantity,
    deduction_unit: deductionUnit,
    zoho_item_id: zohoItemId,
    stock_before: stockBefore,
    stock_after: stockAfter
  }
}

// ==========================================
// PRODUCT MAPPING
// ==========================================

async function getProductMapping(zohoItemId: string, sku?: string) {
  // Try to find mapping by Zoho item ID
  let { data: mapping } = await supabase
    .from('zoho_product_mapping')
    .select('inventory_product_id, location_id, volume_per_unit, volume_unit')
    .eq('zoho_item_id', zohoItemId)
    .single()

  // If not found, try by SKU
  if (!mapping && sku) {
    const { data: product } = await supabase
      .from('products')
      .select('id')
      .eq('sku', sku)
      .single()

    if (product) {
      mapping = {
        inventory_product_id: product.id,
        location_id: null, // Use default location
        volume_per_unit: 1,
        volume_unit: 'ml'
      }
    }
  }

  return mapping
}

function inferVolumeFromLineItem(item: any) {
  const sources = [
    item.name,
    item.description,
    item.sku
  ].filter(Boolean)

  for (const source of sources) {
    const parsed = parseVolumeFromText(String(source))
    if (parsed) {
      return parsed
    }
  }

  return 1
}

function parseVolumeFromText(text: string) {
  const normalized = text.toLowerCase()

  const mlMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(ml|milliliter|milliliters)\b/)
  if (mlMatch) {
    return Number(mlMatch[1])
  }

  const gMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(g|gram|grams)\b/)
  if (gMatch) {
    return Number(gMatch[1])
  }

  const kgMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(kg|kilogram|kilograms)\b/)
  if (kgMatch) {
    return Number(kgMatch[1]) * 1000
  }

  const lMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(l|liter|liters)\b/)
  if (lMatch) {
    return Number(lMatch[1]) * 1000
  }

  return null
}

async function getDefaultLocation() {
  // Get the default sales location (usually "Store")
  const { data: location } = await supabase
    .from('locations')
    .select('id')
    .eq('code', 'STORE')
    .single()

  return location?.id || null
}

// ==========================================
// LOGGING & NOTIFICATIONS
// ==========================================

async function logZohoSync(logData: any) {
  await supabase
    .from('zoho_sync_log')
    .insert(logData)
}

async function createLowStockAlert(productId: string, locationId: string, quantity: number) {
  await supabase
    .from('low_stock_alerts')
    .insert({
      product_id: productId,
      location_id: locationId,
      current_quantity: quantity,
      alert_type: quantity <= 0 ? 'out_of_stock' : 'low_stock',
      created_at: new Date().toISOString()
    })
}

async function sendSyncErrorNotification(invoice: any, errors: any[]) {
  console.log('📧 Sending sync error notification')
  // TODO: Send email/SMS to admin about sync errors
  // For now, just log it
  console.log({
    invoice_number: invoice.invoice_number,
    errors: errors
  })
}

// ==========================================
// WEBHOOK SIGNATURE VERIFICATION
// ==========================================

async function verifyZohoSignature(payload: any, signature: string): Promise<boolean> {
  // Get webhook secret from environment
  const webhookSecret = Deno.env.get('ZOHO_WEBHOOK_SECRET')
  
  if (!webhookSecret) {
    console.warn('⚠️ ZOHO_WEBHOOK_SECRET not set, skipping verification')
    return true // Allow in development, but warn
  }

  // Verify signature using HMAC-SHA256
  try {
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(webhookSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )

    const data = encoder.encode(JSON.stringify(payload))
    const signatureBuffer = await crypto.subtle.sign('HMAC', key, data)
    const computedSignature = Array.from(new Uint8Array(signatureBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')

    return computedSignature === signature
  } catch (error) {
    console.error('❌ Error verifying signature:', error)
    return false
  }
}

// ==========================================
// MANUAL SYNC ENDPOINT
// ==========================================

/**
 * Manual sync endpoint to fetch and sync recent invoices
 * Use this for initial setup or if webhooks fail
 */
app.post('/sync-invoices', async (c) => {
  try {
    const { start_date, end_date } = await c.req.json()
    
    console.log(`🔄 Manual sync requested: ${start_date} to ${end_date}`)

    // Fetch invoices from Zoho Books API
    const invoices = await fetchZohoInvoices(start_date, end_date)
    
    console.log(`📥 Fetched ${invoices.length} invoices from Zoho Books`)

    const results = []
    for (const invoice of invoices) {
      try {
        await processInvoice(invoice, 'manual_sync')
        results.push({ invoice_id: invoice.invoice_id, status: 'success' })
      } catch (error) {
        results.push({ 
          invoice_id: invoice.invoice_id, 
          status: 'error', 
          error: error.message 
        })
      }
    }

    return c.json({
      success: true,
      invoices_processed: results.length,
      results: results
    })

  } catch (error) {
    console.error('❌ Error in manual sync:', error)
    return c.json({ 
      error: 'Manual sync failed', 
      details: error.message 
    }, 500)
  }
})

/**
 * Fetch invoices from Zoho Books within a date range
 */
async function fetchZohoInvoices(startDate: string, endDate: string) {
  const zohoApiUrl = 'https://www.zohoapis.com/books/v3/invoices'
  const accessToken = await getZohoAccessToken()
  const organizationId = Deno.env.get('ZOHO_ORGANIZATION_ID')

  if (!accessToken || !organizationId) {
    throw new Error('Zoho API credentials not configured')
  }

  const url = new URL(zohoApiUrl)
  url.searchParams.append('organization_id', organizationId)
  
  // For custom date filtering in Zoho Books, use 'date' parameter with date range
  // Format: date_start and date_end without filter_by parameter
  if (startDate && endDate) {
    url.searchParams.append('date_start', startDate)
    url.searchParams.append('date_end', endDate)
  } else {
    // Default to all invoices from the last 90 days
    const today = new Date()
    const ninetyDaysAgo = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000)
    url.searchParams.append('date_start', ninetyDaysAgo.toISOString().split('T')[0])
    url.searchParams.append('date_end', today.toISOString().split('T')[0])
  }

  console.log('📤 Fetching invoices from Zoho:', url.toString())
  console.log('   Date range:', startDate, 'to', endDate)

  const response = await fetch(url.toString(), {
    headers: {
      'Authorization': `Zoho-oauthtoken ${accessToken}`,
      'Content-Type': 'application/json'
    }
  })

  if (!response.ok) {
    const errorBody = await response.text()
    console.error('❌ Zoho API error:', response.status, errorBody)
    throw new Error(`Zoho API error: ${response.statusText} - ${errorBody}`)
  }

  const data = await response.json()
  console.log('✅ Fetched', data.invoices?.length || 0, 'invoices from Zoho')
  return data.invoices || []
}

// ==========================================
// PRODUCT MAPPING MANAGEMENT
// ==========================================

/**
 * Create/update product mapping between Zoho and inventory
 */
app.post('/product-mapping', async (c) => {
  try {
    const { zoho_item_id, inventory_product_id, location_id, zoho_item_name, volume_per_unit, volume_unit } = await c.req.json()

    // Debug logging
    console.log('📝 Creating product mapping:')
    console.log('  Zoho Item ID:', zoho_item_id, typeof zoho_item_id)
    console.log('  Inventory Product ID:', inventory_product_id, typeof inventory_product_id)
    console.log('  Location ID:', location_id, typeof location_id)
    console.log('  Zoho Item Name:', zoho_item_name)

    const mappingData = {
      zoho_item_id,
      zoho_item_name: zoho_item_name || null,
      inventory_product_id,
      location_id,
      volume_per_unit: volume_per_unit || inferVolumeFromLineItem({ name: zoho_item_name }) || 1,
      volume_unit: volume_unit || 'ml',
      updated_at: new Date().toISOString()
    }

    console.log('📤 Inserting data:', JSON.stringify(mappingData, null, 2))

    const { data, error } = await supabase
      .from('zoho_product_mapping')
      .upsert(mappingData)
      .select()

    if (error) {
      console.error('❌ Database error:', error)
      throw error
    }

    console.log('✅ Mapping created successfully:', data)
    return c.json({ success: true, mapping: data })
  } catch (error) {
    console.error('❌ Error creating product mapping:', error)
    return c.json({ error: error.message }, 500)
  }
})

/**
 * Get all product mappings
 */
app.get('/product-mapping', async (c) => {
  try {
    // Fetch mappings without joins (since products are in localStorage)
    const { data: mappings, error } = await supabase
      .from('zoho_product_mapping')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    // Format for frontend (add placeholder product/location info)
    const formattedMappings = mappings?.map(m => ({
      ...m,
      inventory_product: {
        id: m.inventory_product_id,
        name: 'Product ID: ' + m.inventory_product_id,
        sku: m.inventory_product_id
      },
      location: {
        id: m.location_id,
        name: m.location_id.charAt(0).toUpperCase() + m.location_id.slice(1)
      }
    })) || []

    return c.json({ success: true, mappings: formattedMappings })
  } catch (error) {
    console.error('❌ Error fetching mappings:', error)
    return c.json({ error: error.message }, 500)
  }
})

/**
 * Get sync log (recent syncs)
 */
app.get('/sync-log', async (c) => {
  try {
    const { data: logs, error } = await supabase
      .from('zoho_sync_log')
      .select('*')
      .order('synced_at', { ascending: false })
      .limit(100)

    if (error) throw error

    return c.json({ success: true, logs })
  } catch (error) {
    console.error('❌ Error fetching sync log:', error)
    return c.json({ error: error.message }, 500)
  }
})

/**
 * Test webhook endpoint (for debugging)
 */
app.post('/test-webhook', async (c) => {
  const testPayload = {
    event_type: 'invoice.paid',
    data: {
      invoice: {
        invoice_id: 'test-123',
        invoice_number: 'INV-TEST-001',
        customer_name: 'Test Customer',
        total: 150000,
        line_items: [
          {
            item_id: 'test-item-1',
            name: 'Creed Aventus 100ml',
            sku: 'CREED-AVE-100',
            quantity: 2,
            rate: 75000
          }
        ]
      }
    }
  }

  await processInvoice(testPayload.data.invoice, testPayload.event_type)
  
  return c.json({ 
    success: true, 
    message: 'Test webhook processed',
    payload: testPayload 
  })
})

/**
 * Test Zoho connection (verify credentials work)
 */
app.post('/test-connection', async (c) => {
  try {
    console.log('🔍 Testing Zoho Books connection...')
    
    // Try to get access token
    const accessToken = await getZohoAccessToken()
    const organizationId = Deno.env.get('ZOHO_ORGANIZATION_ID')

    if (!organizationId) {
      throw new Error('ZOHO_ORGANIZATION_ID not set')
    }

    // Test API call - fetch organization info
    const response = await fetch(
      `https://www.zohoapis.com/books/v3/organizations/${organizationId}?organization_id=${organizationId}`,
      {
        headers: {
          'Authorization': `Zoho-oauthtoken ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      const errorData = await response.text()
      throw new Error(`Zoho API test failed: ${response.status} - ${errorData}`)
    }

    const data = await response.json()
    
    return c.json({
      success: true,
      message: 'Zoho Books connection successful!',
      organization: {
        name: data.organization?.name,
        currency: data.organization?.currency_code,
        id: data.organization?.organization_id
      }
    })

  } catch (error) {
    console.error('❌ Zoho connection test failed:', error)
    return c.json({
      success: false,
      error: error.message
    }, 400)
  }
})

/**
 * Diagnostics endpoint - Shows exactly what's wrong with Zoho config
 */
app.get('/diagnostics', async (c) => {
  const diagnostics: any = {
    timestamp: new Date().toISOString(),
    environment_variables: {},
    token_refresh_test: null,
    recommendations: []
  }

  // Check environment variables
  const clientId = Deno.env.get('ZOHO_CLIENT_ID')
  const clientSecret = Deno.env.get('ZOHO_CLIENT_SECRET')
  const refreshToken = Deno.env.get('ZOHO_REFRESH_TOKEN')
  const orgId = Deno.env.get('ZOHO_ORGANIZATION_ID')

  diagnostics.environment_variables = {
    ZOHO_CLIENT_ID: clientId ? `✅ Set (${clientId.substring(0, 15)}...)` : '❌ Not set',
    ZOHO_CLIENT_SECRET: clientSecret ? `✅ Set (${clientSecret.substring(0, 10)}...)` : '❌ Not set',
    ZOHO_REFRESH_TOKEN: refreshToken ? `✅ Set (${refreshToken.substring(0, 20)}...)` : '❌ Not set',
    ZOHO_ORGANIZATION_ID: orgId ? `✅ Set (${orgId})` : '❌ Not set',
    ZOHO_WEBHOOK_SECRET: Deno.env.get('ZOHO_WEBHOOK_SECRET') ? '✅ Set' : '⚠️ Not set (optional)'
  }

  // Check if all required vars are set
  if (!clientId || !clientSecret || !refreshToken || !orgId) {
    diagnostics.recommendations.push('❌ Missing required environment variables. Set all required secrets in Supabase.')
    return c.json(diagnostics)
  }

  // Test token refresh
  try {
    const tokenUrl = 'https://accounts.zoho.com/oauth/v2/token'
    const params = new URLSearchParams({
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token'
    })

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString()
    })

    const responseText = await response.text()
    
    let responseData
    try {
      responseData = JSON.parse(responseText)
    } catch {
      responseData = { raw: responseText }
    }

    diagnostics.token_refresh_test = {
      status: response.status,
      status_text: response.statusText,
      response: responseData
    }

    if (response.ok && responseData.access_token) {
      diagnostics.token_refresh_test.result = '✅ SUCCESS - Token refresh working!'
      diagnostics.recommendations.push('✅ Your Zoho credentials are valid and working correctly.')
    } else if (responseData.error === 'invalid_client') {
      diagnostics.token_refresh_test.result = '❌ INVALID CLIENT - Client ID or Secret is wrong'
      diagnostics.recommendations.push('❌ Your ZOHO_CLIENT_ID or ZOHO_CLIENT_SECRET is incorrect.')
      diagnostics.recommendations.push('→ Verify credentials at https://api-console.zoho.com/')
    } else if (responseData.error === 'invalid_code') {
      diagnostics.token_refresh_test.result = '❌ INVALID REFRESH TOKEN'
      diagnostics.recommendations.push('❌ Your ZOHO_REFRESH_TOKEN is invalid or expired.')
      diagnostics.recommendations.push('→ Generate a new refresh token:')
      diagnostics.recommendations.push('  1. Go to https://accounts.zoho.com/developerconsole')
      diagnostics.recommendations.push('  2. Select your client → Generate Code')
      diagnostics.recommendations.push('  3. Scope: ZohoBooks.fullaccess.all')
      diagnostics.recommendations.push('  4. Duration: 10 minutes')
      diagnostics.recommendations.push('  5. Exchange code for refresh token')
      diagnostics.recommendations.push('  6. Update ZOHO_REFRESH_TOKEN secret')
    } else {
      diagnostics.token_refresh_test.result = `❌ ERROR: ${responseData.error || 'Unknown error'}`
      diagnostics.recommendations.push(`❌ Zoho API returned error: ${JSON.stringify(responseData)}`)
    }

  } catch (error) {
    diagnostics.token_refresh_test = {
      result: '❌ EXCEPTION',
      error: error.message
    }
    diagnostics.recommendations.push(`❌ Exception during token refresh: ${error.message}`)
  }

  return c.json(diagnostics)
})

/**
 * Fetch Zoho items/products for mapping
 */
app.get('/items', async (c) => {
  try {
    console.log('📦 Fetching Zoho Books items...')
    
    const accessToken = await getZohoAccessToken()
    const organizationId = Deno.env.get('ZOHO_ORGANIZATION_ID')

    const response = await fetch(
      `https://www.zohoapis.com/books/v3/items?organization_id=${organizationId}`,
      {
        headers: {
          'Authorization': `Zoho-oauthtoken ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch Zoho items: ${response.statusText}`)
    }

    const data = await response.json()
    
    return c.json({
      success: true,
      items: data.items || []
    })

  } catch (error) {
    console.error('❌ Error fetching Zoho items:', error)
    return c.json({
      success: false,
      error: error.message
    }, 400)
  }
})

/**
 * List all organizations this user has access to
 * Use this to find the correct organization ID
 */
app.get('/organizations', async (c) => {
  try {
    console.log('🏢 Fetching Zoho Organizations...')
    
    const accessToken = await getZohoAccessToken()

    const response = await fetch(
      'https://www.zohoapis.com/books/v3/organizations',
      {
        headers: {
          'Authorization': `Zoho-oauthtoken ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      const errorBody = await response.text()
      throw new Error(`Failed to fetch organizations: ${response.status} - ${errorBody}`)
    }

    const data = await response.json()
    
    console.log('✅ Found', data.organizations?.length || 0, 'organizations')
    
    return c.json({
      success: true,
      organizations: data.organizations || [],
      message: 'Copy the organization_id from your desired organization and update ZOHO_ORGANIZATION_ID in Supabase secrets'
    })

  } catch (error) {
    console.error('❌ Error fetching organizations:', error)
    return c.json({
      success: false,
      error: error.message
    }, 400)
  }
})

export default app
