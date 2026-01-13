import React, { useState, useEffect } from 'react'
import { 
  ClipboardCheck, 
  Plus, 
  Search, 
  AlertCircle, 
  CheckCircle,
  XCircle,
  Package,
  TrendingUp,
  TrendingDown,
  Save,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react'
import { AuditEntryRow } from './AuditEntryRow'

interface Product {
  id: string
  name: string
  sku?: string  // Optional since CSV imports may not have it
  category?: string  // Optional
  categoryName?: string  // Alternative field name from CSV imports
  unit: 'KG' | 'PIECES'
  warehouseQty?: number
  storeQty?: number
  labQty?: number
  lekkiQty?: number
  locations?: {
    warehouse?: number
    store?: number
    lab?: number
    lekki?: number
  }
}

interface AuditEntry {
  productId: string
  productName: string
  productSku: string
  location: 'warehouse' | 'store' | 'lab' | 'lekki'
  systemQty: number
  countedQty: number | null
  // Container breakdown for oils/bulk items (KG)
  fullContainers?: number  // Number of full containers
  containerSize?: number   // Size of each full container (e.g., 25kg)
  partialQty?: number      // Partial/opened container amount
  variance: number
  status: 'pending' | 'counted' | 'variance'
  notes?: string  // Optional notes for this entry
}

interface Audit {
  id: string
  date: string
  location: string
  auditType: 'full' | 'monthly-oil'
  status: 'in-progress' | 'completed'
  totalItems: number
  countedItems: number
  varianceCount: number
  notes: string
  entries: AuditEntry[]
}

export function AuditView() {
  const [audits, setAudits] = useState<Audit[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [activeAudit, setActiveAudit] = useState<Audit | null>(null)
  const [showNewAuditModal, setShowNewAuditModal] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState<'warehouse' | 'store' | 'lab' | 'lekki'>('warehouse')
  const [auditType, setAuditType] = useState<'full' | 'monthly-oil'>('full')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'counted' | 'variance'>('all')

  // Load data
  useEffect(() => {
    loadProducts()
    loadAudits()
  }, [])

  // Listen for storage changes (e.g., when CSV is imported)
  useEffect(() => {
    const handleStorageChange = () => {
      loadProducts()
      loadAudits()
    }
    
    window.addEventListener('storage', handleStorageChange)
    
    // Also listen for custom event from import
    window.addEventListener('productsImported', handleStorageChange)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('productsImported', handleStorageChange)
    }
  }, [])

  const loadProducts = () => {
    try {
      const stored = localStorage.getItem('inventory_products')
      if (stored) {
        const parsedProducts = JSON.parse(stored)
        console.log('🔍 AuditView - Products loaded:', parsedProducts.length, 'products')
        console.log('🔍 First product structure:', parsedProducts[0])
        setProducts(parsedProducts)
      } else {
        console.log('⚠️ AuditView - No products in localStorage')
        setProducts([])
      }
    } catch (error) {
      console.error('Error loading products:', error)
      setProducts([])
    }
  }

  const loadAudits = () => {
    try {
      const stored = localStorage.getItem('inventory_audits')
      if (stored) {
        setAudits(JSON.parse(stored))
      }
    } catch (error) {
      console.error('Error loading audits:', error)
    }
  }

  const saveAudits = (updatedAudits: Audit[]) => {
    try {
      localStorage.setItem('inventory_audits', JSON.stringify(updatedAudits))
      setAudits(updatedAudits)
    } catch (error) {
      console.error('Error saving audits:', error)
    }
  }

  const startNewAudit = () => {
    console.log('🔍 Starting audit - Total products:', products.length)
    console.log('🔍 Audit type:', auditType)
    console.log('🔍 Selected location:', selectedLocation)
    
    // Filter products based on audit type
    let productsToAudit = products
    if (auditType === 'monthly-oil') {
      productsToAudit = products.filter(p => p.unit === 'KG')
      console.log('🔍 Filtered for KG products:', productsToAudit.length)
    }

    const entries: AuditEntry[] = productsToAudit.map(product => {
      // Handle both flat structure (warehouseQty) and nested structure (locations.warehouse)
      let systemQty = 0
      
      if (selectedLocation === 'warehouse') {
        systemQty = product.warehouseQty ?? product.locations?.warehouse ?? 0
      } else if (selectedLocation === 'store') {
        systemQty = product.storeQty ?? product.locations?.store ?? 0
      } else if (selectedLocation === 'lab') {
        systemQty = product.labQty ?? product.locations?.lab ?? 0
      } else {
        systemQty = product.lekkiQty ?? product.locations?.lekki ?? 0
      }

      console.log(`🔍 Product: ${product.name}, Location: ${selectedLocation}, Qty: ${systemQty}`)

      return {
        productId: product.id,
        productName: product.name,
        productSku: product.sku || '',
        location: selectedLocation,
        systemQty,
        countedQty: null,
        variance: 0,
        status: 'pending' as const
      }
    })

    console.log('🔍 Total entries created:', entries.length)

    const newAudit: Audit = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      location: selectedLocation.charAt(0).toUpperCase() + selectedLocation.slice(1),
      auditType,
      status: 'in-progress',
      totalItems: entries.length,
      countedItems: 0,
      varianceCount: 0,
      notes: '',
      entries
    }

    const updated = [newAudit, ...audits]
    saveAudits(updated)
    setActiveAudit(newAudit)
    setShowNewAuditModal(false)
  }

  const updateCount = (entryIndex: number, updates: Partial<AuditEntry>) => {
    if (!activeAudit) return

    const updatedEntries = [...activeAudit.entries]
    const entry = updatedEntries[entryIndex]
    
    // Merge updates into entry
    Object.assign(entry, updates)
    
    // Recalculate variance and status if countedQty was updated
    if (updates.countedQty !== undefined && entry.countedQty !== null) {
      entry.variance = entry.countedQty - entry.systemQty
      entry.status = entry.variance === 0 ? 'counted' : 'variance'
    }

    const countedItems = updatedEntries.filter(e => e.countedQty !== null).length
    const varianceCount = updatedEntries.filter(e => e.countedQty !== null && e.variance !== 0).length

    const updatedAudit = {
      ...activeAudit,
      entries: updatedEntries,
      countedItems,
      varianceCount
    }

    setActiveAudit(updatedAudit)

    // Update in storage
    const updatedAudits = audits.map(a => a.id === updatedAudit.id ? updatedAudit : a)
    saveAudits(updatedAudits)
  }

  const completeAudit = () => {
    if (!activeAudit) return

    const allCounted = activeAudit.entries.every(e => e.countedQty !== null)
    if (!allCounted) {
      alert('Please count all items before completing the audit')
      return
    }

    const updatedAudit = {
      ...activeAudit,
      status: 'completed' as const
    }

    const updatedAudits = audits.map(a => a.id === updatedAudit.id ? updatedAudit : a)
    saveAudits(updatedAudits)
    setActiveAudit(null)

    alert('Audit completed successfully!')
  }

  const applyAdjustments = () => {
    if (!activeAudit) return

    const varianceEntries = activeAudit.entries.filter(e => e.variance !== 0)
    if (varianceEntries.length === 0) {
      alert('No variances to adjust')
      return
    }

    if (!confirm(`Apply ${varianceEntries.length} stock adjustments?`)) return

    // Update product quantities
    const updatedProducts = products.map(product => {
      const entry = activeAudit.entries.find(e => e.productId === product.id)
      if (!entry || entry.countedQty === null) return product

      // Update both flat structure and nested structure for compatibility
      const updatedProduct = { ...product }
      
      // Update flat structure (legacy)
      if (entry.location === 'warehouse') {
        updatedProduct.warehouseQty = entry.countedQty
      } else if (entry.location === 'store') {
        updatedProduct.storeQty = entry.countedQty
      } else if (entry.location === 'lab') {
        updatedProduct.labQty = entry.countedQty
      } else {
        updatedProduct.lekkiQty = entry.countedQty
      }
      
      // Update nested structure (new from CSV import)
      if (updatedProduct.locations) {
        updatedProduct.locations = {
          ...updatedProduct.locations,
          [entry.location]: entry.countedQty
        }
      }

      return updatedProduct
    })

    localStorage.setItem('inventory_products', JSON.stringify(updatedProducts))
    setProducts(updatedProducts)

    alert('Stock adjustments applied successfully!')
  }

  // Filter entries
  const filteredEntries = activeAudit?.entries.filter(entry => {
    const matchesSearch = 
      (entry.productName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (entry.productSku?.toLowerCase() || '').includes(searchTerm.toLowerCase())

    const matchesStatus = 
      filterStatus === 'all' ? true :
      filterStatus === entry.status

    return matchesSearch && matchesStatus
  }) || []

  // If viewing active audit
  if (activeAudit) {
    return (
      <div className="space-y-6">
        {/* Audit Header */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setActiveAudit(null)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {activeAudit.location} Stock Audit
                </h3>
                <p className="text-sm text-gray-500">
                  Started {new Date(activeAudit.date).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {activeAudit.status === 'in-progress' && (
                <>
                  <button
                    onClick={applyAdjustments}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Apply Adjustments
                  </button>
                  <button
                    onClick={completeAudit}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Complete Audit
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-blue-600">Total Items</p>
                <Package className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-blue-900">{activeAudit.totalItems}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-green-600">Counted</p>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-green-900">
                {activeAudit.countedItems} / {activeAudit.totalItems}
              </p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-yellow-600">Variances</p>
                <AlertCircle className="w-5 h-5 text-yellow-600" />
              </div>
              <p className="text-2xl font-bold text-yellow-900">{activeAudit.varianceCount}</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-purple-600">Progress</p>
              </div>
              <p className="text-2xl font-bold text-purple-900">
                {activeAudit.totalItems > 0 
                  ? Math.round((activeAudit.countedItems / activeAudit.totalItems) * 100)
                  : 0}%
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Items</option>
              <option value="pending">Pending</option>
              <option value="counted">Counted</option>
              <option value="variance">Has Variance</option>
            </select>
          </div>
          
          {/* Pro Tip Banner */}
          <div className="mt-4 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-2xl">⚡</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-1">Excel-Style Speed Entry!</h4>
                <p className="text-sm text-gray-700 mb-2">
                  Click any count field and type formulas like Excel:
                </p>
                <div className="flex flex-wrap gap-2">
                  <code className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-mono text-green-600">25*2+0.05</code>
                  <code className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-mono text-green-600">50+25+0.5</code>
                  <code className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-mono text-green-600">(10+15)*2</code>
                  <span className="text-xs text-gray-600 flex items-center">→ Press Enter to save! 🎯</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Audit Entries */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">System Qty</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Counted Qty</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Variance</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredEntries.map((entry, index) => {
                  const actualIndex = activeAudit.entries.findIndex(e => e === entry)
                  const product = products.find(p => p.id === entry.productId)
                  const productUnit = product?.unit || 'PIECES'
                  
                  return (
                    <AuditEntryRow
                      key={index}
                      entry={entry}
                      productUnit={productUnit}
                      onUpdate={(updates) => updateCount(actualIndex, updates)}
                      disabled={activeAudit.status === 'completed'}
                    />
                  )
                })}
              </tbody>
            </table>
          </div>
          {filteredEntries.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No items found
            </div>
          )}
        </div>
      </div>
    )
  }

  // Main audit list view
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Stock Audits</h3>
            <p className="text-gray-600">Conduct physical stock counts and track variances</p>
          </div>
          <button
            onClick={() => setShowNewAuditModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Start New Audit
          </button>
        </div>
      </div>

      {/* Audit History */}
      {audits.length > 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Items</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Variances</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {audits.map((audit) => (
                  <tr key={audit.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-900">
                      {new Date(audit.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-gray-900">{audit.location}</td>
                    <td className="px-6 py-4 text-right text-gray-600">
                      {audit.countedItems} / {audit.totalItems}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {audit.varianceCount > 0 ? (
                        <span className="text-yellow-600 font-medium">{audit.varianceCount}</span>
                      ) : (
                        <span className="text-gray-400">0</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center">
                        {audit.status === 'in-progress' ? (
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">
                            In Progress
                          </span>
                        ) : (
                          <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">
                            Completed
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center">
                        <button
                          onClick={() => setActiveAudit(audit)}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          View Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <ClipboardCheck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Audits Yet</h3>
          <p className="text-gray-600 mb-6">Start your first stock audit to track inventory accuracy</p>
          <button
            onClick={() => setShowNewAuditModal(true)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Start First Audit
          </button>
        </div>
      )}

      {/* New Audit Modal */}
      {showNewAuditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Start New Audit</h3>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Location
              </label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="warehouse">Warehouse</option>
                <option value="store">Store</option>
                <option value="lab">Lab</option>
                <option value="lekki">Lekki</option>
              </select>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Audit Type
              </label>
              <select
                value={auditType}
                onChange={(e) => setAuditType(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="full">Full Audit - All Products</option>
                <option value="monthly-oil">Monthly Oil Audit - Weigh Oils (KG only)</option>
              </select>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800 mb-2">
                {auditType === 'monthly-oil' ? (
                  <>
                    <strong>Monthly Oil Weighing:</strong> This will create an audit for{' '}
                    <strong>{products.filter(p => p.unit === 'KG').length} perfume oil products</strong> (KG only) 
                    in the selected location. Weigh each container to track oil levels.
                  </>
                ) : (
                  <>
                    This will create an audit for all <strong>{products.length} products</strong> in the selected location.
                  </>
                )}
              </p>
              {auditType === 'monthly-oil' && (
                <p className="text-xs text-blue-600 mt-2">
                  💡 Typically done on the 1st of each month
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowNewAuditModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={startNewAudit}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Start Audit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}