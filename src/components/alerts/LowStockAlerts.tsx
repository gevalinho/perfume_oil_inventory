import React, { useState, useEffect } from 'react'
import { AlertTriangle, Bell, BellOff, Package, TrendingDown, MapPin } from 'lucide-react'

interface LowStockItem {
  id: string
  name: string
  sku?: string
  category?: string
  unit: string
  totalStock: number
  reorderLevel: number
  locations: {
    warehouse?: number
    store?: number
    lab?: number
    lekki?: number
  }
  severity: 'critical' | 'warning' | 'low'
}

export function LowStockAlerts() {
  const [alerts, setAlerts] = useState<LowStockItem[]>([])
  const [alertsEnabled, setAlertsEnabled] = useState(true)
  const [showOnlyOutOfStock, setShowOnlyOutOfStock] = useState(false)

  useEffect(() => {
    loadAlerts()
    
    // Reload alerts when products change
    const handleStorageChange = () => loadAlerts()
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('productsImported', handleStorageChange)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('productsImported', handleStorageChange)
    }
  }, [showOnlyOutOfStock])

  const loadAlerts = () => {
    try {
      const stored = localStorage.getItem('inventory_products')
      if (!stored) {
        setAlerts([])
        return
      }

      const products = JSON.parse(stored)
      const lowStockItems: LowStockItem[] = []

      products.forEach((product: any) => {
        const totalStock = product.totalStock || 0
        // Default reorder level: 10 for KG, 20 for PIECES
        const reorderLevel = product.reorderLevel || (product.unit === 'KG' ? 10 : 20)

        // Determine severity
        let severity: 'critical' | 'warning' | 'low' = 'low'
        if (totalStock === 0) {
          severity = 'critical'
        } else if (totalStock <= reorderLevel * 0.5) {
          severity = 'warning'
        }

        // Only include if stock is low
        if (showOnlyOutOfStock) {
          if (totalStock === 0) {
            lowStockItems.push({
              id: product.id,
              name: product.name,
              sku: product.sku,
              category: product.categoryName || product.category,
              unit: product.unit,
              totalStock,
              reorderLevel,
              locations: product.locations || {},
              severity
            })
          }
        } else {
          if (totalStock <= reorderLevel) {
            lowStockItems.push({
              id: product.id,
              name: product.name,
              sku: product.sku,
              category: product.categoryName || product.category,
              unit: product.unit,
              totalStock,
              reorderLevel,
              locations: product.locations || {},
              severity
            })
          }
        }
      })

      // Sort by severity (critical first)
      lowStockItems.sort((a, b) => {
        const severityOrder = { critical: 0, warning: 1, low: 2 }
        return severityOrder[a.severity] - severityOrder[b.severity]
      })

      setAlerts(lowStockItems)

      // Save alerts enabled state
      const enabled = localStorage.getItem('low_stock_alerts_enabled')
      if (enabled !== null) {
        setAlertsEnabled(enabled === 'true')
      }
    } catch (error) {
      console.error('Error loading low stock alerts:', error)
      setAlerts([])
    }
  }

  const toggleAlerts = () => {
    const newState = !alertsEnabled
    setAlertsEnabled(newState)
    localStorage.setItem('low_stock_alerts_enabled', newState.toString())
  }

  const getSeverityBadge = (severity: 'critical' | 'warning' | 'low') => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-700 border-red-200'
      case 'warning':
        return 'bg-orange-100 text-orange-700 border-orange-200'
      case 'low':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200'
    }
  }

  const getSeverityText = (severity: 'critical' | 'warning' | 'low') => {
    switch (severity) {
      case 'critical':
        return 'Out of Stock'
      case 'warning':
        return 'Very Low'
      case 'low':
        return 'Low Stock'
    }
  }

  const criticalCount = alerts.filter(a => a.severity === 'critical').length
  const warningCount = alerts.filter(a => a.severity === 'warning').length
  const lowCount = alerts.filter(a => a.severity === 'low').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${alerts.length > 0 ? 'bg-red-100' : 'bg-gray-100'}`}>
              <AlertTriangle className={`w-6 h-6 ${alerts.length > 0 ? 'text-red-600' : 'text-gray-400'}`} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Low Stock Alerts</h3>
              <p className="text-sm text-gray-600">
                {alertsEnabled ? 'Monitoring stock levels' : 'Alerts disabled'}
              </p>
            </div>
          </div>
          <button
            onClick={toggleAlerts}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              alertsEnabled
                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {alertsEnabled ? (
              <>
                <Bell className="w-5 h-5" />
                Alerts ON
              </>
            ) : (
              <>
                <BellOff className="w-5 h-5" />
                Alerts OFF
              </>
            )}
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-red-50 rounded-lg p-4 border border-red-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-red-600">Out of Stock</p>
              <Package className="w-5 h-5 text-red-600" />
            </div>
            <p className="text-2xl font-bold text-red-900">{criticalCount}</p>
          </div>
          <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-orange-600">Very Low</p>
              <TrendingDown className="w-5 h-5 text-orange-600" />
            </div>
            <p className="text-2xl font-bold text-orange-900">{warningCount}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-yellow-600">Low Stock</p>
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
            </div>
            <p className="text-2xl font-bold text-yellow-900">{lowCount}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-blue-600">Total Alerts</p>
              <Bell className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-blue-900">{alerts.length}</p>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showOnlyOutOfStock}
              onChange={(e) => setShowOnlyOutOfStock(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Show only out of stock items</span>
          </label>
        </div>
      </div>

      {/* Alerts List */}
      {alerts.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">All Good!</h3>
          <p className="text-gray-600">
            {showOnlyOutOfStock 
              ? 'No products are out of stock' 
              : 'All products are above their reorder levels'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Current Stock</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Reorder Level</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Locations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {alerts.map((alert) => (
                  <tr key={alert.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full border ${getSeverityBadge(alert.severity)}`}>
                        {getSeverityText(alert.severity)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{alert.name}</p>
                        {alert.sku && <p className="text-sm text-gray-500">SKU: {alert.sku}</p>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {alert.category || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-medium ${
                        alert.severity === 'critical' ? 'text-red-600' :
                        alert.severity === 'warning' ? 'text-orange-600' :
                        'text-yellow-600'
                      }`}>
                        {alert.totalStock} {alert.unit}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {alert.reorderLevel} {alert.unit}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(alert.locations).map(([location, qty]) => (
                          qty !== undefined && qty !== null && (
                            <div key={location} className="flex items-center gap-1 text-xs">
                              <MapPin className="w-3 h-3 text-gray-400" />
                              <span className="text-gray-600 capitalize">{location}:</span>
                              <span className="font-medium text-gray-900">{qty}</span>
                            </div>
                          )
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Help Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <Bell className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-blue-900 mb-2">About Stock Alerts</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>🔴 <strong>Out of Stock:</strong> Immediate attention required - product unavailable</li>
              <li>🟠 <strong>Very Low:</strong> Stock below 50% of reorder level - order soon</li>
              <li>🟡 <strong>Low Stock:</strong> Stock at or below reorder level - consider reordering</li>
              <li>💡 <strong>Tip:</strong> Set reorder levels in product settings to customize alerts</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
