// Inventory Management API Routes
// Using PostgreSQL for data persistence

import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import * as kv from './kv_store.tsx'
import { createClient } from 'jsr:@supabase/supabase-js@2'

export const inventoryApp = new Hono()

// Add CORS to inventory app
inventoryApp.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

// Helper to generate unique IDs
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
)

// ============================================================================
// LOCATIONS API
// ============================================================================

// Initialize default locations if they don't exist
async function initializeDefaultLocations() {
  const locations = await kv.getByPrefix('location:')
  
  if (!locations || locations.length === 0) {
    const defaultLocations = [
      { id: 'loc-warehouse', name: 'Warehouse', code: 'WH', description: 'Main warehouse', is_active: true },
      { id: 'loc-store', name: 'Store', code: 'ST', description: 'Retail store', is_active: true },
      { id: 'loc-lab', name: 'Lab', code: 'LAB', description: 'Laboratory', is_active: true },
      { id: 'loc-lekki', name: 'Lekki', code: 'LEK', description: 'Lekki location', is_active: true }
    ]
    
    const keys = defaultLocations.map(l => `location:${l.id}`)
    await kv.mset(keys, defaultLocations)
    console.log('✅ Initialized 4 default locations')
  }
}

// Get all locations
inventoryApp.get('/locations', async (c) => {
  try {
    await initializeDefaultLocations()
    const locations = await kv.getByPrefix('location:')
    const activeLocations = locations.filter((l: any) => l.is_active !== false)
    
    return c.json({ success: true, data: activeLocations })
  } catch (error) {
    console.error('Error fetching locations:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Create new location
inventoryApp.post('/locations', async (c) => {
  try {
    const body = await c.req.json()
    const { name, code, description } = body

    if (!name || !code) {
      return c.json({ success: false, error: 'Name and code are required' }, 400)
    }

    const id = `loc-${generateId()}`
    const location = {
      id,
      name,
      code,
      description: description || '',
      is_active: true,
      created_at: new Date().toISOString()
    }

    await kv.set(`location:${id}`, location)

    return c.json({ success: true, data: location })
  } catch (error) {
    console.error('Error creating location:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// ============================================================================
// CATEGORIES API
// ============================================================================

// Initialize default categories
async function initializeDefaultCategories() {
  const categories = await kv.getByPrefix('category:')
  
  if (!categories || categories.length === 0) {
    const defaultCategories = [
      { id: 'cat-niche', name: 'Niche', code: 'NICHE', is_active: true },
      { id: 'cat-designer', name: 'Designer', code: 'DESIGNER', is_active: true },
      { id: 'cat-diffusers', name: 'Diffusers', code: 'DIFF', is_active: true },
      { id: 'cat-bottles', name: 'Bottles', code: 'BOTTLE', is_active: true },
      { id: 'cat-accessories', name: 'Accessories', code: 'ACC', is_active: true },
      { id: 'cat-raw', name: 'Raw Materials', code: 'RAW', is_active: true }
    ]
    
    const keys = defaultCategories.map(c => `category:${c.id}`)
    await kv.mset(keys, defaultCategories)
    console.log('✅ Initialized 6 default categories')
  }
}

// Get all categories
inventoryApp.get('/categories', async (c) => {
  try {
    await initializeDefaultCategories()
    const categories = await kv.getByPrefix('category:')
    const activeCategories = categories.filter((c: any) => c.is_active !== false)
    
    return c.json({ success: true, data: activeCategories })
  } catch (error) {
    console.error('Error fetching categories:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// ============================================================================
// PRODUCTS API
// ============================================================================

// Helper to get or create category by name
async function getOrCreateCategory(categoryName: string) {
  const categories = await kv.getByPrefix('category:')
  let category = categories.find((c: any) => 
    c.name.toLowerCase() === categoryName.toLowerCase()
  )
  
  if (!category) {
    const id = `cat-${generateId()}`
    category = {
      id,
      name: categoryName,
      code: categoryName.substring(0, 10).toUpperCase(),
      is_active: true,
      created_at: new Date().toISOString()
    }
    await kv.set(`category:${id}`, category)
    console.log(`✅ Created new category: ${categoryName}`)
  }
  
  return category
}

// Import products from CSV
inventoryApp.post('/products/import', async (c) => {
  try {
    const { products } = await c.req.json()

    if (!products || !Array.isArray(products) || products.length === 0) {
      return c.json({ success: false, error: 'No products provided' }, 400)
    }

    console.log(`📥 Starting import of ${products.length} products...`)

    const results = {
      total: products.length,
      successful: 0,
      failed: 0,
      errors: [] as any[]
    }

    // Process each product
    for (let i = 0; i < products.length; i++) {
      const product = products[i]

      try {
        // Check if product already exists by name
        const { data: existingProducts } = await supabase
          .from('products')
          .select('id')
          .ilike('name', product.name)
          .limit(1)

        let productId
        const productData = {
          name: product.name,
          category: product.category || 'Uncategorized',
          category_name: product.category || 'Uncategorized',
          unit: product.unit || 'PIECES',
          reorder_level: parseFloat(product.reorder_level || 10),
          status: 'active',
          updated_at: new Date().toISOString()
        }

        if (existingProducts && existingProducts.length > 0) {
          // Update existing product
          productId = existingProducts[0].id
          
          const { error: updateError } = await supabase
            .from('products')
            .update(productData)
            .eq('id', productId)

          if (updateError) {
            throw new Error(`Failed to update product: ${updateError.message}`)
          }
          
          console.log(`✅ Updated existing product: ${product.name}`)
        } else {
          // Create new product
          productId = `prod-${generateId()}`
          
          const { error: insertError } = await supabase
            .from('products')
            .insert({
              id: productId,
              ...productData,
              created_at: new Date().toISOString()
            })

          if (insertError) {
            throw new Error(`Failed to create product: ${insertError.message}`)
          }
          
          console.log(`✅ Created new product: ${product.name}`)
        }

        // Update stock levels for each location
        const locations = ['warehouse', 'store', 'lab', 'lekki']
        
        for (const locationId of locations) {
          const quantity = parseFloat(product[locationId] || 0)
          
          const { error: stockError } = await supabase
            .from('stock_levels')
            .upsert({
              product_id: productId,
              location_id: locationId,
              quantity_on_hand: quantity,
              reorder_level: parseFloat(product.reorder_level || 10),
              updated_at: new Date().toISOString()
            })

          if (stockError) {
            console.warn(`⚠️ Failed to update stock for ${locationId}:`, stockError.message)
          }
        }

        results.successful++
      } catch (error) {
        console.error(`❌ Error importing product ${product.name}:`, error)
        results.failed++
        results.errors.push({
          row: i + 1,
          product: product.name,
          error: String(error)
        })
      }
    }

    console.log(`✅ Import complete: ${results.successful} successful, ${results.failed} failed`)

    return c.json({
      success: true,
      data: results
    })
  } catch (error) {
    console.error('❌ Error importing products:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get all products with inventory
inventoryApp.get('/products', async (c) => {
  try {
    const search = c.req.query('search')
    const categoryId = c.req.query('category_id')
    
    // Get all products from PostgreSQL
    let query = supabase
      .from('products')
      .select('*')
      .eq('status', 'active')
    
    // Apply search filter
    if (search) {
      query = query.ilike('name', `%${search}%`)
    }
    
    // Apply category filter
    if (categoryId && categoryId !== 'all') {
      query = query.eq('category', categoryId)
    }
    
    const { data: products, error: productsError } = await query
    
    if (productsError) {
      console.error('Error fetching products:', productsError)
      return c.json({ success: false, error: productsError.message }, 500)
    }
    
    if (!products || products.length === 0) {
      return c.json({ success: true, data: [] })
    }
    
    // Get stock levels for each product
    const productsWithInventory = await Promise.all(
      products.map(async (product: any) => {
        // Get stock levels from stock_levels table
        const { data: stockLevels } = await supabase
          .from('stock_levels')
          .select('location_id, quantity_on_hand')
          .eq('product_id', product.id)
        
        const locations: any = {
          warehouse: 0,
          store: 0,
          lab: 0,
          lekki: 0
        }
        
        let totalStock = 0
        
        if (stockLevels) {
          stockLevels.forEach((sl: any) => {
            const qty = parseFloat(sl.quantity_on_hand || 0)
            totalStock += qty
            locations[sl.location_id] = qty
          })
        }
        
        // Calculate status
        let status = 'In Stock'
        if (totalStock === 0) {
          status = 'Out of Stock'
        } else if (product.reorder_level && totalStock <= product.reorder_level) {
          status = 'Low in Stock'
        }
        
        // Note: WAC calculation removed as wac column doesn't exist in current schema
        const totalValue = 0
        
        return {
          id: product.id,
          name: product.name,
          categoryName: product.category_name || product.category || 'Uncategorized',
          unit: product.unit,
          wac: 0,  // WAC will be calculated from purchases in future
          status,
          reorderLevel: product.reorder_level || 0,
          totalStock,
          totalValue,
          locations
        }
      })
    )
    
    return c.json({ success: true, data: productsWithInventory })
  } catch (error) {
    console.error('Error fetching products:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Create new product
inventoryApp.post('/products', async (c) => {
  try {
    const body = await c.req.json()
    const { name, categoryId, unit, wac, reorderLevel, notes } = body

    if (!name || !categoryId || !unit) {
      return c.json({ 
        success: false, 
        error: 'Name, category, and unit are required' 
      }, 400)
    }

    // Get category name
    const category = await kv.get(`category:${categoryId}`)
    
    const id = `prod-${generateId()}`
    const product = {
      id,
      name,
      category_id: categoryId,
      category_name: category?.name || 'Uncategorized',
      unit,
      wac: wac || 0,
      reorder_level: reorderLevel || 0,
      notes: notes || null,
      is_active: true,
      created_at: new Date().toISOString()
    }

    await kv.set(`product:${id}`, product)

    // Initialize inventory at all locations with 0 quantity
    const locations = await kv.getByPrefix('location:')
    for (const location of locations) {
      await kv.set(`inventory:${id}:${location.id}`, {
        product_id: id,
        product_name: name,
        location_id: location.id,
        location_name: location.name,
        quantity: 0,
        updated_at: new Date().toISOString()
      })
    }

    return c.json({ success: true, data: product })
  } catch (error) {
    console.error('Error creating product:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Update product
inventoryApp.put('/products/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const body = await c.req.json()

    const product = await kv.get(`product:${id}`)
    if (!product) {
      return c.json({ success: false, error: 'Product not found' }, 404)
    }

    const updated = {
      ...product,
      ...body,
      updated_at: new Date().toISOString()
    }

    await kv.set(`product:${id}`, updated)

    return c.json({ success: true, data: updated })
  } catch (error) {
    console.error('Error updating product:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Delete product (soft delete)
inventoryApp.delete('/products/:id', async (c) => {
  try {
    const id = c.req.param('id')

    const product = await kv.get(`product:${id}`)
    if (!product) {
      return c.json({ success: false, error: 'Product not found' }, 404)
    }

    // Check if product has stock
    const inventoryItems = await kv.getByPrefix(`inventory:${id}:`)
    const totalStock = inventoryItems.reduce((sum: number, inv: any) => 
      sum + parseFloat(inv.quantity || 0), 0
    )

    if (totalStock > 0) {
      return c.json({ 
        success: false, 
        error: 'Cannot delete product with existing stock' 
      }, 400)
    }

    // Soft delete
    product.is_active = false
    await kv.set(`product:${id}`, product)

    return c.json({ success: true, data: product })
  } catch (error) {
    console.error('Error deleting product:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// ============================================================================
// DASHBOARD API
// ============================================================================

inventoryApp.get('/dashboard/stats', async (c) => {
  try {
    return c.json({
      success: true,
      data: {
        totalProducts: 0,
        totalValue: 0,
        lowStockCount: 0,
        outOfStockCount: 0,
        todaySales: 0,
        todaySalesValue: 0,
        pendingTransfers: 0,
        locations: {
          'Warehouse': { products: 0, value: 0 },
          'Store': { products: 0, value: 0 },
          'Lab': { products: 0, value: 0 },
          'Lekki': { products: 0, value: 0 }
        }
      }
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

inventoryApp.get('/dashboard/activity', async (c) => {
  try {
    return c.json({ success: true, data: [] })
  } catch (error) {
    console.error('Error fetching activity:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

inventoryApp.get('/dashboard/alerts', async (c) => {
  try {
    return c.json({ success: true, data: [] })
  } catch (error) {
    console.error('Error fetching alerts:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// ============================================================================
// PURCHASES API (Multi-user sync ready)
// ============================================================================

// Get all purchases
inventoryApp.get('/purchases', async (c) => {
  try {
    const purchases = await kv.getByPrefix('purchase:')
    // Sort by date descending
    purchases.sort((a: any, b: any) => 
      new Date(b.purchaseDate || b.created_at).getTime() - new Date(a.purchaseDate || a.created_at).getTime()
    )
    return c.json({ success: true, data: purchases })
  } catch (error) {
    console.error('Error fetching purchases:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Create purchase
inventoryApp.post('/purchases', async (c) => {
  try {
    const data = await c.req.json()
    const id = `purch-${generateId()}`
    
    const purchase = {
      id,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    await kv.set(`purchase:${id}`, purchase)
    console.log(`✅ Created purchase: ${id}`)
    
    return c.json({ success: true, data: purchase })
  } catch (error) {
    console.error('Error creating purchase:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Update purchase
inventoryApp.put('/purchases/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const data = await c.req.json()
    
    const existing = await kv.get(`purchase:${id}`)
    if (!existing) {
      return c.json({ success: false, error: 'Purchase not found' }, 404)
    }
    
    const updated = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString()
    }
    
    await kv.set(`purchase:${id}`, updated)
    return c.json({ success: true, data: updated })
  } catch (error) {
    console.error('Error updating purchase:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Delete purchase
inventoryApp.delete('/purchases/:id', async (c) => {
  try {
    const id = c.req.param('id')
    await kv.del(`purchase:${id}`)
    return c.json({ success: true })
  } catch (error) {
    console.error('Error deleting purchase:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Get recent suppliers
inventoryApp.get('/purchases/suppliers/recent', async (c) => {
  try {
    const limit = parseInt(c.req.query('limit') || '20')
    const purchases = await kv.getByPrefix('purchase:')
    
    // Extract unique suppliers from purchases
    const suppliers = new Set<string>()
    purchases.forEach((purchase: any) => {
      if (purchase.supplier && purchase.supplier.trim()) {
        suppliers.add(purchase.supplier.trim())
      }
    })
    
    // Convert to array and limit
    const recentSuppliers = Array.from(suppliers).slice(0, limit)
    
    return c.json({ success: true, data: recentSuppliers })
  } catch (error) {
    console.error('Error fetching recent suppliers:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// ============================================================================
// SALES API (Multi-user sync ready)
// ============================================================================

// Get all sales
inventoryApp.get('/sales', async (c) => {
  try {
    const sales = await kv.getByPrefix('sale:')
    sales.sort((a: any, b: any) => 
      new Date(b.saleDate || b.created_at).getTime() - new Date(a.saleDate || a.created_at).getTime()
    )
    return c.json({ success: true, data: sales })
  } catch (error) {
    console.error('Error fetching sales:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Create sale
inventoryApp.post('/sales', async (c) => {
  try {
    const data = await c.req.json()
    const id = `sale-${generateId()}`
    
    const sale = {
      id,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    await kv.set(`sale:${id}`, sale)
    console.log(`✅ Created sale: ${id}`)
    
    return c.json({ success: true, data: sale })
  } catch (error) {
    console.error('Error creating sale:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// ============================================================================
// TRANSFERS API (Multi-user sync ready)
// ============================================================================

// Get all transfers
inventoryApp.get('/transfers', async (c) => {
  try {
    const transfers = await kv.getByPrefix('transfer:')
    transfers.sort((a: any, b: any) => 
      new Date(b.transferDate || b.created_at).getTime() - new Date(a.transferDate || a.created_at).getTime()
    )
    return c.json({ success: true, data: transfers })
  } catch (error) {
    console.error('Error fetching transfers:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Create transfer
inventoryApp.post('/transfers', async (c) => {
  try {
    const data = await c.req.json()
    const id = `trans-${generateId()}`
    
    const transfer = {
      id,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    await kv.set(`transfer:${id}`, transfer)
    console.log(`✅ Created transfer: ${id}`)
    
    return c.json({ success: true, data: transfer })
  } catch (error) {
    console.error('Error creating transfer:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// ============================================================================
// DISPENSING API (Multi-user sync ready)
// ============================================================================

// Get all dispensing records
inventoryApp.get('/dispensing', async (c) => {
  try {
    const dispensing = await kv.getByPrefix('dispense:')
    dispensing.sort((a: any, b: any) => 
      new Date(b.dispensedDate || b.created_at).getTime() - new Date(a.dispensedDate || a.created_at).getTime()
    )
    return c.json({ success: true, data: dispensing })
  } catch (error) {
    console.error('Error fetching dispensing:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Create dispensing record
inventoryApp.post('/dispensing', async (c) => {
  try {
    const data = await c.req.json()
    const id = `disp-${generateId()}`
    
    const dispensing = {
      id,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    await kv.set(`dispense:${id}`, dispensing)
    console.log(`✅ Created dispensing: ${id}`)
    
    return c.json({ success: true, data: dispensing })
  } catch (error) {
    console.error('Error creating dispensing:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// ============================================================================
// AUDITS API (Multi-user sync ready)
// ============================================================================

// Get all audits
inventoryApp.get('/audits', async (c) => {
  try {
    const audits = await kv.getByPrefix('audit:')
    audits.sort((a: any, b: any) => 
      new Date(b.auditDate || b.created_at).getTime() - new Date(a.auditDate || a.created_at).getTime()
    )
    return c.json({ success: true, data: audits })
  } catch (error) {
    console.error('Error fetching audits:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Create audit
inventoryApp.post('/audits', async (c) => {
  try {
    const data = await c.req.json()
    const id = `audit-${generateId()}`
    
    const audit = {
      id,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    await kv.set(`audit:${id}`, audit)
    console.log(`✅ Created audit: ${id}`)
    
    return c.json({ success: true, data: audit })
  } catch (error) {
    console.error('Error creating audit:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

// Update audit
inventoryApp.put('/audits/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const data = await c.req.json()
    
    const existing = await kv.get(`audit:${id}`)
    if (!existing) {
      return c.json({ success: false, error: 'Audit not found' }, 404)
    }
    
    const updated = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString()
    }
    
    await kv.set(`audit:${id}`, updated)
    return c.json({ success: true, data: updated })
  } catch (error) {
    console.error('Error updating audit:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})