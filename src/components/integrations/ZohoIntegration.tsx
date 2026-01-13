import React, { useState, useEffect } from 'react'
import { supabase } from '../../utils/supabase/client'
import { toast } from 'sonner@2.0.3'
import { 
  Zap, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  Link as LinkIcon,
  AlertTriangle,
  Package,
  ArrowRight,
  Settings,
  Play,
  Calendar,
  Download,
  FileText,
  TrendingDown,
  Stethoscope
} from 'lucide-react'
import { projectId, publicAnonKey } from '../../utils/supabase/info'
import { ZohoDiagnostics } from '../diagnostics/ZohoDiagnostics'

interface ProductMapping {
  id: string
  zoho_item_id: string
  zoho_item_name?: string
  inventory_product_id: string
  location_id: string
  created_at: string
  inventory_product?: {
    name: string
    sku: string
  }
  location?: {
    name: string
  }
}

interface SyncLog {
  id: string
  zoho_invoice_id: string
  invoice_number: string
  customer_name: string
  total_amount: number
  event_type: string
  items_count: number
  items_synced: number
  errors: any
  synced_at: string
}

interface ZohoSettings {
  webhookUrl: string
  accessToken: string
  organizationId: string
  webhookSecret: string
  isConfigured: boolean
}

export function ZohoIntegration() {
  const [mappings, setMappings] = useState<ProductMapping[]>([])
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [locations, setLocations] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  
  // Granular loading states for better UX
  const [syncingInvoices, setSyncingInvoices] = useState(false)
  const [testingWebhook, setTestingWebhook] = useState(false)
  const [loadingLogs, setLoadingLogs] = useState(false)
  const [loadingMappings, setLoadingMappings] = useState(false)
  const [creatingMapping, setCreatingMapping] = useState(false)
  
  const [activeTab, setActiveTab] = useState<'overview' | 'mapping' | 'logs' | 'settings' | 'diagnostics'>('overview')
  
  // Settings
  const [settings, setSettings] = useState<ZohoSettings>({
    webhookUrl: `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho/webhook`,
    accessToken: '',
    organizationId: '',
    webhookSecret: '',
    isConfigured: false
  })

  // New mapping form
  const [newMapping, setNewMapping] = useState({
    zoho_item_id: '',
    zoho_item_name: '',
    inventory_product_id: '',
    location_id: '',
    volume_per_unit: 100,
    volume_unit: 'ml'
  })

  // Manual sync form
  const [manualSync, setManualSync] = useState({
    start_date: '',
    end_date: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadMappings(),
        loadSyncLogs(),
        loadProducts(),
        loadLocations()
      ])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadMappings = async () => {
    setLoadingMappings(true)
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho/product-mapping`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        // Enhance mappings with actual product data from localStorage
        const stored = localStorage.getItem('inventory_products')
        const localProducts = stored ? JSON.parse(stored) : []
        
        const enhancedMappings = (data.mappings || []).map((mapping: any) => {
          const product = localProducts.find((p: any) => p.id === mapping.inventory_product_id)
          return {
            ...mapping,
            inventory_product: product ? {
              name: product.name,
              sku: product.sku
            } : {
              name: 'Product ID: ' + mapping.inventory_product_id,
              sku: mapping.inventory_product_id
            },
            volume_per_unit: mapping.volume_per_unit ?? 1,
            volume_unit: mapping.volume_unit ?? 'ml',
            location: {
              name: mapping.location_id.charAt(0).toUpperCase() + mapping.location_id.slice(1)
            }
          }
        })
        
        setMappings(enhancedMappings)
      }
    } catch (error) {
      console.error('Error loading mappings:', error)
    } finally {
      setLoadingMappings(false)
    }
  }

  const loadSyncLogs = async () => {
    setLoadingLogs(true)
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho/sync-log`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        setSyncLogs(data.logs || [])
      }
    } catch (error) {
      console.error('Error loading sync logs:', error)
    } finally {
      setLoadingLogs(false)
    }
  }

  const loadProducts = async () => {
    try {
      // Load products from localStorage (not Supabase)
      const stored = localStorage.getItem('inventory_products')
      if (stored) {
        const data = JSON.parse(stored)
        setProducts(data)
      } else {
        setProducts([])
      }
    } catch (error) {
      console.error('Error loading products:', error)
      setProducts([])
    }
  }

  const loadLocations = async () => {
    try {
      // Use hardcoded locations that match the app structure
      const hardcodedLocations = [
        { id: 'warehouse', name: 'Warehouse', code: 'WH' },
        { id: 'store', name: 'Store', code: 'ST' },
        { id: 'lab', name: 'Lab', code: 'LAB' },
        { id: 'lekki', name: 'Lekki', code: 'LEK' }
      ]
      setLocations(hardcodedLocations)
    } catch (error) {
      console.error('Error loading locations:', error)
    }
  }

  const handleCreateMapping = async () => {
    if (!newMapping.zoho_item_id || !newMapping.inventory_product_id || !newMapping.location_id) {
      toast.error('Please fill in all fields')
      return
    }

    if (!newMapping.volume_per_unit || Number(newMapping.volume_per_unit) <= 0) {
      toast.error('Volume per unit must be greater than 0')
      return
    }

    setCreatingMapping(true)
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho/product-mapping`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            ...newMapping,
            volume_per_unit: Number(newMapping.volume_per_unit) || 1
          })
        }
      )

      const data = await response.json()
      if (data.success) {
        toast.success('Product mapping created!')
        setNewMapping({
          zoho_item_id: '',
          zoho_item_name: '',
          inventory_product_id: '',
          location_id: '',
          volume_per_unit: 100,
          volume_unit: 'ml'
        })
        loadMappings()
      } else {
        toast.error('Failed to create mapping')
      }
    } catch (error) {
      console.error('Error creating mapping:', error)
      toast.error('Error creating mapping')
    } finally {
      setCreatingMapping(false)
    }
  }

  const handleManualSync = async () => {
    if (!manualSync.start_date || !manualSync.end_date) {
      toast.error('Please select date range')
      return
    }

    setSyncingInvoices(true)
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho/sync-invoices`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify(manualSync)
        }
      )

      const data = await response.json()
      if (data.success) {
        toast.success(`Synced ${data.invoices_processed} invoices!`)
        loadSyncLogs()
      } else {
        toast.error('Sync failed')
      }
    } catch (error) {
      console.error('Error syncing:', error)
      toast.error('Error during sync')
    } finally {
      setSyncingInvoices(false)
    }
  }

  const handleTestWebhook = async () => {
    setTestingWebhook(true)
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho/test-webhook`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      )

      const data = await response.json()
      if (data.success) {
        toast.success('Test webhook processed successfully!')
        loadSyncLogs()
      } else {
        toast.error('Test webhook failed')
      }
    } catch (error) {
      console.error('Error testing webhook:', error)
      toast.error('Error testing webhook')
    } finally {
      setTestingWebhook(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Zoho Books Integration</h2>
            <p className="text-sm text-gray-500">
              Auto-sync sales from Zoho Books to inventory system
            </p>
          </div>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Status Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <h3 className="font-semibold text-blue-900 mb-2">🔄 How It Works</h3>
            <ol className="text-sm text-blue-800 space-y-1">
              <li>1. <strong>Map products:</strong> Link Zoho products to inventory products</li>
              <li>2. <strong>Configure webhook:</strong> Set up Zoho to send sales events</li>
              <li>3. <strong>Auto-sync:</strong> When you create invoices in Zoho, stock deducts automatically</li>
              <li>4. <strong>Real-time updates:</strong> Inventory stays in sync across all locations</li>
            </ol>
          </div>
          <div className="flex-shrink-0">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{mappings.length}</div>
                <div className="text-xs text-gray-600 mt-1">Products Mapped</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex">
            {[
              { id: 'overview', label: 'Overview', icon: Zap },
              { id: 'mapping', label: 'Product Mapping', icon: LinkIcon },
              { id: 'logs', label: 'Sync Logs', icon: FileText },
              { id: 'settings', label: 'Settings', icon: Settings },
              { id: 'diagnostics', label: 'Diagnostics', icon: Stethoscope }
            ].map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                    <div>
                      <div className="text-2xl font-bold text-green-900">
                        {syncLogs.filter(l => !l.errors).length}
                      </div>
                      <div className="text-sm text-green-700">Successful Syncs</div>
                    </div>
                  </div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <XCircle className="w-8 h-8 text-red-600" />
                    <div>
                      <div className="text-2xl font-bold text-red-900">
                        {syncLogs.filter(l => l.errors).length}
                      </div>
                      <div className="text-sm text-red-700">Failed Syncs</div>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <Package className="w-8 h-8 text-blue-600" />
                    <div>
                      <div className="text-2xl font-bold text-blue-900">{mappings.length}</div>
                      <div className="text-sm text-blue-700">Products Mapped</div>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <TrendingDown className="w-8 h-8 text-purple-600" />
                    <div>
                      <div className="text-2xl font-bold text-purple-900">
                        {syncLogs.reduce((sum, log) => sum + log.items_synced, 0)}
                      </div>
                      <div className="text-sm text-purple-700">Items Synced</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Manual Sync */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-4">📥 Manual Sync</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Fetch and sync invoices from Zoho Books for a specific date range
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={manualSync.start_date}
                      onChange={(e) => setManualSync(prev => ({ ...prev, start_date: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={manualSync.end_date}
                      onChange={(e) => setManualSync(prev => ({ ...prev, end_date: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={handleManualSync}
                      disabled={syncingInvoices}
                      className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {syncingInvoices ? (
                        <>
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          Syncing...
                        </>
                      ) : (
                        <>
                          <Download className="w-5 h-5" />
                          Sync Invoices
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Test Webhook */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <h3 className="font-semibold text-yellow-900 mb-2">🧪 Test Webhook</h3>
                <p className="text-sm text-yellow-800 mb-4">
                  Test the webhook integration with a sample invoice
                </p>
                <button
                  onClick={handleTestWebhook}
                  disabled={testingWebhook}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {testingWebhook ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      Run Test
                    </>
                  )}
                </button>
              </div>

              {/* Recent Syncs */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Recent Syncs</h3>
                <div className="space-y-2">
                  {syncLogs.slice(0, 5).map((log) => (
                    <div
                      key={log.id}
                      className={`flex items-center justify-between p-4 border rounded-lg ${
                        log.errors ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {log.errors ? (
                          <XCircle className="w-5 h-5 text-red-600" />
                        ) : (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        )}
                        <div>
                          <div className="font-medium text-gray-900">
                            {log.invoice_number} - {log.customer_name}
                          </div>
                          <div className="text-sm text-gray-600">
                            {log.items_synced} of {log.items_count} items synced • {new Date(log.synced_at).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-gray-900">
                          ₦{log.total_amount.toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500">{log.event_type}</div>
                      </div>
                    </div>
                  ))}
                  {syncLogs.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No syncs yet. Create an invoice in Zoho Books or run a manual sync.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Product Mapping Tab */}
          {activeTab === 'mapping' && (
            <div className="space-y-6">
              {/* Add Mapping Form */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="font-semibold text-blue-900 mb-4">➕ Add Product Mapping</h3>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Zoho Item ID *
                    </label>
                    <input
                      type="text"
                      value={newMapping.zoho_item_id}
                      onChange={(e) => setNewMapping(prev => ({ ...prev, zoho_item_id: e.target.value }))}
                      placeholder="e.g., 982000000567093"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Zoho Item Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={newMapping.zoho_item_name}
                      onChange={(e) => setNewMapping(prev => ({ ...prev, zoho_item_name: e.target.value }))}
                      placeholder="e.g., Creed Aventus 100ml"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Inventory Product *
                    </label>
                    <select
                      value={newMapping.inventory_product_id}
                      onChange={(e) => setNewMapping(prev => ({ ...prev, inventory_product_id: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="">Select product...</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} ({product.sku})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location *
                    </label>
                    <select
                      value={newMapping.location_id}
                      onChange={(e) => setNewMapping(prev => ({ ...prev, location_id: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="">Select location...</option>
                      {locations.map((location) => (
                        <option key={location.id} value={location.id}>
                          {location.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Volume per Unit (ml)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={newMapping.volume_per_unit}
                      onChange={(e) => setNewMapping(prev => ({ ...prev, volume_per_unit: Number(e.target.value) }))}
                      placeholder="e.g., 100"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
                <button
                  onClick={handleCreateMapping}
                  disabled={creatingMapping}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {creatingMapping ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <LinkIcon className="w-5 h-5" />
                      Create Mapping
                    </>
                  )}
                </button>
              </div>

              {/* Instructions */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-semibold text-yellow-900 mb-2">📚 How to Find Zoho Item ID</h3>
                <ol className="text-sm text-yellow-800 space-y-1">
                  <li>1. Go to Zoho Books → Items</li>
                  <li>2. Click on a product</li>
                  <li>3. Look at the URL: <code className="bg-white px-2 py-1 rounded">https://books.zoho.com/app#/items/<strong>982000000567093</strong></code></li>
                  <li>4. Copy the ID number and paste it above</li>
                </ol>
              </div>

              {/* Mappings Table */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Current Mappings ({mappings.length})</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Zoho Item ID
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Zoho Item Name
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                          <ArrowRight className="w-4 h-4 inline" />
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Inventory Product
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Location
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Volume/Unit
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Created
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {mappings.map((mapping) => (
                        <tr key={mapping.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                              {mapping.zoho_item_id}
                            </code>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {mapping.zoho_item_name || '-'}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <ArrowRight className="w-4 h-4 text-gray-400 mx-auto" />
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-gray-900">
                              {mapping.inventory_product?.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {mapping.inventory_product?.sku}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {mapping.location?.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-700">
                            {mapping.volume_per_unit || 1} {mapping.volume_unit || 'ml'}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {new Date(mapping.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                      {mappings.length === 0 && (
                        <tr>
                          <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                            No product mappings yet. Add one above to get started!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Sync Logs Tab */}
          {activeTab === 'logs' && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">All Sync Logs ({syncLogs.length})</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Items</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Event</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {syncLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          {log.errors ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded text-xs">
                              <XCircle className="w-3 h-3" />
                              Failed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                              <CheckCircle className="w-3 h-3" />
                              Success
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-900">{log.invoice_number}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{log.customer_name}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">₦{log.total_amount.toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {log.items_synced} / {log.items_count}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{log.event_type}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {new Date(log.synced_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {syncLogs.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                          No sync logs yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="font-semibold text-blue-900 mb-4">⚙️ Webhook Configuration</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Webhook URL (Use this in Zoho Books)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={settings.webhookUrl}
                        readOnly
                        className="flex-1 px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg font-mono text-sm"
                      />
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(settings.webhookUrl)
                          toast.success('Webhook URL copied!')
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-semibold text-yellow-900 mb-2">📋 Setup Instructions:</h4>
                    <ol className="text-sm text-yellow-800 space-y-2">
                      <li>1. Go to <strong>Zoho Books → Settings → Webhooks</strong></li>
                      <li>2. Click <strong>"Create Webhook"</strong></li>
                      <li>3. Paste the webhook URL above</li>
                      <li>4. Select events: <code className="bg-white px-2 py-1 rounded">invoice.created</code> and <code className="bg-white px-2 py-1 rounded">invoice.paid</code></li>
                      <li>5. Save and copy the webhook secret</li>
                      <li>6. Add the secret to your Supabase environment variables as <code className="bg-white px-2 py-1 rounded">ZOHO_WEBHOOK_SECRET</code></li>
                    </ol>
                  </div>

                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h4 className="font-semibold text-red-900 mb-2">🔒 Environment Variables Required:</h4>
                    <p className="text-sm text-red-800 mb-2">
                      Add these to your Supabase project's Edge Function secrets:
                    </p>
                    <ul className="text-sm text-red-800 space-y-1 font-mono">
                      <li>• ZOHO_WEBHOOK_SECRET (from Zoho Books webhook setup)</li>
                      <li>• ZOHO_ACCESS_TOKEN (OAuth token for API access)</li>
                      <li>• ZOHO_ORGANIZATION_ID (your Zoho Books org ID)</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Documentation */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-4">📚 Documentation</h3>
                <div className="space-y-2 text-sm text-gray-700">
                  <p>• <strong>Webhook Events:</strong> invoice.created, invoice.paid</p>
                  <p>• <strong>Sync Method:</strong> Real-time webhooks + manual sync fallback</p>
                  <p>�� <strong>Stock Deduction:</strong> Automatic on invoice creation/payment</p>
                  <p>• <strong>Duplicate Prevention:</strong> Each invoice synced only once</p>
                  <p>• <strong>Error Handling:</strong> Unmapped products logged, not synced</p>
                  <p>• <strong>Audit Trail:</strong> All syncs logged in zoho_sync_log table</p>
                </div>
              </div>
            </div>
          )}

          {/* Diagnostics Tab */}
          {activeTab === 'diagnostics' && (
            <div className="space-y-6">
              <h3 className="font-semibold text-gray-900 mb-4">🔍 Diagnostics</h3>
              <p className="text-sm text-gray-600 mb-4">
                Check the status of your Zoho integration and troubleshoot common issues
              </p>
              <ZohoDiagnostics />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
