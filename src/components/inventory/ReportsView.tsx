import React, { useState, useEffect } from 'react'
import { Download, FileText, DollarSign, Package, TrendingUp, Calendar } from 'lucide-react'
import { getLocations, Location } from '../../utils/api/inventory'
import { projectId, publicAnonKey } from '../../utils/supabase/info'

const BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/api/reports`

export function ReportsView() {
  const [locations, setLocations] = useState<Location[]>([])
  const [loading, setLoading] = useState(false)

  // Filters for exports
  const [inventoryLocationFilter, setInventoryLocationFilter] = useState('all')
  const [purchaseFilters, setPurchaseFilters] = useState({
    locationId: 'all',
    startDate: '',
    endDate: ''
  })
  const [salesFilters, setSalesFilters] = useState({
    locationId: 'all',
    startDate: '',
    endDate: ''
  })
  const [transferFilters, setTransferFilters] = useState({
    status: 'all',
    startDate: '',
    endDate: ''
  })
  const [dispensingFilters, setDispensingFilters] = useState({
    locationId: 'all',
    startDate: '',
    endDate: ''
  })
  const [adjustmentFilters, setAdjustmentFilters] = useState({
    locationId: 'all',
    adjustmentType: 'all',
    startDate: '',
    endDate: ''
  })

  // Report data
  const [valuationData, setValuationData] = useState<any>(null)
  const [profitLossData, setProfitLossData] = useState<any>(null)
  const [reportFilters, setReportFilters] = useState({
    locationId: 'all',
    startDate: '',
    endDate: ''
  })

  useEffect(() => {
    loadLocations()
  }, [])

  const loadLocations = async () => {
    try {
      const result = await getLocations()
      if (result.success && result.data) {
        setLocations(result.data)
      }
    } catch (error) {
      console.error('Error loading locations:', error)
    }
  }

  const downloadExport = async (endpoint: string, params: any = {}) => {
    try {
      setLoading(true)

      const queryParams = new URLSearchParams()
      Object.keys(params).forEach(key => {
        if (params[key] && params[key] !== 'all') {
          queryParams.append(key, params[key])
        }
      })

      const query = queryParams.toString() ? `?${queryParams.toString()}` : ''
      const url = `${BASE_URL}${endpoint}${query}`

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      })

      if (!response.ok) {
        throw new Error('Export failed')
      }

      const blob = await response.blob()
      const downloadUrl = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = downloadUrl
      
      // Get filename from Content-Disposition header or use default
      const contentDisposition = response.headers.get('Content-Disposition')
      const filename = contentDisposition
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
        : `export-${Date.now()}.csv`
      
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(downloadUrl)
      document.body.removeChild(a)

      alert('Export downloaded successfully!')
    } catch (error) {
      console.error('Error downloading export:', error)
      alert('Failed to download export. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const loadValuationReport = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams()
      if (reportFilters.locationId !== 'all') {
        params.append('location_id', reportFilters.locationId)
      }

      const query = params.toString() ? `?${params.toString()}` : ''
      const url = `${BASE_URL}/report/valuation${query}`

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      })

      const result = await response.json()
      if (result.success) {
        setValuationData(result.data)
      }
    } catch (error) {
      console.error('Error loading valuation report:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadProfitLossReport = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams()
      if (reportFilters.startDate) params.append('start_date', reportFilters.startDate)
      if (reportFilters.endDate) params.append('end_date', reportFilters.endDate)

      const query = params.toString() ? `?${params.toString()}` : ''
      const url = `${BASE_URL}/report/profit-loss${query}`

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      })

      const result = await response.json()
      if (result.success) {
        setProfitLossData(result.data)
      }
    } catch (error) {
      console.error('Error loading profit/loss report:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Reports & Export</h2>
        <p className="text-gray-600 mt-1">Download data exports and view analytics reports</p>
      </div>

      {/* Data Exports Section */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Download className="w-5 h-5" />
          Data Exports (CSV)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Inventory Export */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-blue-600" />
              <div>
                <h4 className="font-semibold text-gray-900">Inventory Export</h4>
                <p className="text-sm text-gray-500">All products with stock levels</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location Filter
              </label>
              <select
                value={inventoryLocationFilter}
                onChange={(e) => setInventoryLocationFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Locations</option>
                {locations.map(loc => (
                  <option key={loc.id} value={loc.id}>{loc.name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => downloadExport('/export/inventory', {
                location_id: inventoryLocationFilter
              })}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              Download Inventory
            </button>
          </div>

          {/* Purchases Export */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-green-600" />
              <div>
                <h4 className="font-semibold text-gray-900">Purchases Export</h4>
                <p className="text-sm text-gray-500">All purchase records</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <select
                  value={purchaseFilters.locationId}
                  onChange={(e) => setPurchaseFilters({ ...purchaseFilters, locationId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Locations</option>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={purchaseFilters.startDate}
                    onChange={(e) => setPurchaseFilters({ ...purchaseFilters, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={purchaseFilters.endDate}
                    onChange={(e) => setPurchaseFilters({ ...purchaseFilters, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => downloadExport('/export/purchases', {
                location_id: purchaseFilters.locationId,
                start_date: purchaseFilters.startDate,
                end_date: purchaseFilters.endDate
              })}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              Download Purchases
            </button>
          </div>

          {/* Sales Export */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-purple-600" />
              <div>
                <h4 className="font-semibold text-gray-900">Sales Export</h4>
                <p className="text-sm text-gray-500">All sales transactions</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <select
                  value={salesFilters.locationId}
                  onChange={(e) => setSalesFilters({ ...salesFilters, locationId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Locations</option>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={salesFilters.startDate}
                    onChange={(e) => setSalesFilters({ ...salesFilters, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={salesFilters.endDate}
                    onChange={(e) => setSalesFilters({ ...salesFilters, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => downloadExport('/export/sales', {
                location_id: salesFilters.locationId,
                start_date: salesFilters.startDate,
                end_date: salesFilters.endDate
              })}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              Download Sales
            </button>
          </div>

          {/* Transfers Export */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-orange-600" />
              <div>
                <h4 className="font-semibold text-gray-900">Transfers Export</h4>
                <p className="text-sm text-gray-500">All transfer records</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={transferFilters.status}
                  onChange={(e) => setTransferFilters({ ...transferFilters, status: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="In Transit">In Transit</option>
                  <option value="Completed">Completed</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={transferFilters.startDate}
                    onChange={(e) => setTransferFilters({ ...transferFilters, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={transferFilters.endDate}
                    onChange={(e) => setTransferFilters({ ...transferFilters, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => downloadExport('/export/transfers', {
                status: transferFilters.status,
                start_date: transferFilters.startDate,
                end_date: transferFilters.endDate
              })}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              Download Transfers
            </button>
          </div>

          {/* Dispensing Export */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-indigo-600" />
              <div>
                <h4 className="font-semibold text-gray-900">Dispensing Export</h4>
                <p className="text-sm text-gray-500">All dispensing records</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <select
                  value={dispensingFilters.locationId}
                  onChange={(e) => setDispensingFilters({ ...dispensingFilters, locationId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Locations</option>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={dispensingFilters.startDate}
                    onChange={(e) => setDispensingFilters({ ...dispensingFilters, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={dispensingFilters.endDate}
                    onChange={(e) => setDispensingFilters({ ...dispensingFilters, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => downloadExport('/export/dispensing', {
                location_id: dispensingFilters.locationId,
                start_date: dispensingFilters.startDate,
                end_date: dispensingFilters.endDate
              })}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              Download Dispensing
            </button>
          </div>

          {/* Adjustments Export */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-red-600" />
              <div>
                <h4 className="font-semibold text-gray-900">Adjustments Export</h4>
                <p className="text-sm text-gray-500">All adjustment records</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <select
                    value={adjustmentFilters.locationId}
                    onChange={(e) => setAdjustmentFilters({ ...adjustmentFilters, locationId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All</option>
                    {locations.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Type
                  </label>
                  <select
                    value={adjustmentFilters.adjustmentType}
                    onChange={(e) => setAdjustmentFilters({ ...adjustmentFilters, adjustmentType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All</option>
                    <option value="Stock Count">Stock Count</option>
                    <option value="Damage">Damage</option>
                    <option value="Wastage">Wastage</option>
                    <option value="Return">Return</option>
                    <option value="Correction">Correction</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={adjustmentFilters.startDate}
                    onChange={(e) => setAdjustmentFilters({ ...adjustmentFilters, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={adjustmentFilters.endDate}
                    onChange={(e) => setAdjustmentFilters({ ...adjustmentFilters, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => downloadExport('/export/adjustments', {
                location_id: adjustmentFilters.locationId,
                adjustment_type: adjustmentFilters.adjustmentType,
                start_date: adjustmentFilters.startDate,
                end_date: adjustmentFilters.endDate
              })}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              Download Adjustments
            </button>
          </div>
        </div>
      </div>

      {/* Analytics Reports Section */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Analytics Reports
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Inventory Valuation Report */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900">Inventory Valuation</h4>
              <p className="text-sm text-gray-500">Total stock value by category</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <select
                value={reportFilters.locationId}
                onChange={(e) => setReportFilters({ ...reportFilters, locationId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Locations</option>
                {locations.map(loc => (
                  <option key={loc.id} value={loc.id}>{loc.name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={loadValuationReport}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <FileText className="w-4 h-4" />
              Generate Report
            </button>

            {valuationData && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Value:</span>
                  <span className="font-bold text-lg text-gray-900">
                    {formatCurrency(valuationData.summary.totalValue)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Items:</span>
                  <span className="font-semibold text-gray-900">
                    {valuationData.summary.totalItems}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <p className="text-xs font-medium text-gray-700 mb-2">By Category:</p>
                  {Object.keys(valuationData.summary.byCategory).map(category => (
                    <div key={category} className="flex justify-between text-sm py-1">
                      <span className="text-gray-600">{category}:</span>
                      <span className="font-medium text-gray-900">
                        {formatCurrency(valuationData.summary.byCategory[category].value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profit/Loss Report */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900">Profit & Loss</h4>
              <p className="text-sm text-gray-500">Revenue vs Cost analysis</p>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={reportFilters.startDate}
                    onChange={(e) => setReportFilters({ ...reportFilters, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={reportFilters.endDate}
                    onChange={(e) => setReportFilters({ ...reportFilters, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={loadProfitLossReport}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              <DollarSign className="w-4 h-4" />
              Generate Report
            </button>

            {profitLossData && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Revenue:</span>
                  <span className="font-semibold text-green-600">
                    {formatCurrency(profitLossData.totalRevenue)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Cost:</span>
                  <span className="font-semibold text-red-600">
                    {formatCurrency(profitLossData.totalCost)}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Gross Profit:</span>
                  <span className={`font-bold text-lg ${profitLossData.grossProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(profitLossData.grossProfit)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Profit Margin:</span>
                  <span className="font-semibold text-gray-900">
                    {profitLossData.profitMargin.toFixed(2)}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Sales Count:</span>
                  <span className="font-semibold text-gray-900">
                    {profitLossData.salesCount}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
