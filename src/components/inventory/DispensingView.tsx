import React, { useState, useEffect } from 'react'
import { Plus, Search, Beaker, X, AlertCircle } from 'lucide-react'
import {
  getDispensing,
  createDispensing,
  getProducts,
  getLocations,
  Product,
  Location
} from '../../utils/api/inventory'

interface DispensingRecord {
  id: string
  bulk_product: {
    name: string
    unit: string
  }
  bottle_product: {
    name: string
    unit: string
  }
  location: {
    name: string
  }
  bulk_quantity_used: number
  bottles_produced: number
  fill_size_ml?: number
  wastage: number
  dispense_date: string
  batch_number?: string
  notes?: string
  created_by: string
  created_at: string
}

export function DispensingView() {
  const [dispensing, setDispensing] = useState<DispensingRecord[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Filters
  const [locationFilter, setLocationFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Form state
  const [formData, setFormData] = useState({
    locationId: '',
    bulkProductId: '',
    bottleProductId: '',
    bulkQuantityUsed: '',
    bottlesProduced: '',
    fillSizeML: '',
    wastage: '',
    dispenseDate: new Date().toISOString().split('T')[0],
    batchNumber: '',
    notes: ''
  })

  const [formErrors, setFormErrors] = useState<any>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadData()
  }, [locationFilter, startDate, endDate])

  const loadData = async () => {
    try {
      setLoading(true)

      const filters: any = {}
      if (locationFilter !== 'all') filters.location_id = locationFilter
      if (startDate) filters.start_date = startDate
      if (endDate) filters.end_date = endDate

      const [dispensingResult, productsResult, locationsResult] = await Promise.all([
        getDispensing(filters),
        getProducts(),
        getLocations()
      ])

      if (dispensingResult.success && dispensingResult.data) {
        setDispensing(dispensingResult.data)
      }

      if (productsResult.success && productsResult.data) {
        setProducts(productsResult.data)
      }

      if (locationsResult.success && locationsResult.data) {
        setLocations(locationsResult.data)
      }

    } catch (error) {
      console.error('Error loading dispensing records:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    const errors: any = {}
    if (!formData.locationId) errors.locationId = 'Location is required'
    if (!formData.bulkProductId) errors.bulkProductId = 'Bulk product is required'
    if (!formData.bottleProductId) errors.bottleProductId = 'Bottle product is required'
    if (!formData.bulkQuantityUsed || parseFloat(formData.bulkQuantityUsed) <= 0) {
      errors.bulkQuantityUsed = 'Valid bulk quantity required'
    }
    if (!formData.bottlesProduced || parseFloat(formData.bottlesProduced) <= 0) {
      errors.bottlesProduced = 'Valid bottles count required'
    }

    // Validate bulk product is KG
    const bulkProduct = products.find(p => p.id === formData.bulkProductId)
    if (bulkProduct && bulkProduct.unit !== 'KG') {
      errors.bulkProductId = 'Bulk product must use KG unit'
    }

    // Validate bottle product is PIECES
    const bottleProduct = products.find(p => p.id === formData.bottleProductId)
    if (bottleProduct && bottleProduct.unit !== 'PIECES') {
      errors.bottleProductId = 'Bottle product must use PIECES unit'
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      setSubmitting(true)
      setFormErrors({})

      const result = await createDispensing({
        locationId: formData.locationId,
        bulkProductId: formData.bulkProductId,
        bottleProductId: formData.bottleProductId,
        bulkQuantityUsed: parseFloat(formData.bulkQuantityUsed),
        bottlesProduced: parseFloat(formData.bottlesProduced),
        fillSizeML: formData.fillSizeML ? parseFloat(formData.fillSizeML) : undefined,
        wastage: formData.wastage ? parseFloat(formData.wastage) : undefined,
        dispenseDate: formData.dispenseDate,
        batchNumber: formData.batchNumber || undefined,
        notes: formData.notes || undefined
      })

      if (result.success) {
        setShowCreateModal(false)
        setFormData({
          locationId: '',
          bulkProductId: '',
          bottleProductId: '',
          bulkQuantityUsed: '',
          bottlesProduced: '',
          fillSizeML: '',
          wastage: '',
          dispenseDate: new Date().toISOString().split('T')[0],
          batchNumber: '',
          notes: ''
        })
        loadData()
        alert('Dispensing recorded successfully! Inventory updated.')
      } else {
        setFormErrors({ submit: result.error || 'Failed to record dispensing' })
      }
    } catch (error) {
      console.error('Error creating dispensing:', error)
      setFormErrors({ submit: String(error) })
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const filteredDispensing = dispensing.filter(record => {
    if (searchTerm && 
        !record.bulk_product.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !record.bottle_product.name.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false
    }
    return true
  })

  // Calculate stats
  const totalDispensing = filteredDispensing.length
  const totalBulkUsed = filteredDispensing.reduce((sum, d) => sum + d.bulk_quantity_used, 0)
  const totalBottlesProduced = filteredDispensing.reduce((sum, d) => sum + d.bottles_produced, 0)
  const totalWastage = filteredDispensing.reduce((sum, d) => sum + d.wastage, 0)
  const wastagePercentage = totalBulkUsed > 0 ? (totalWastage / totalBulkUsed) * 100 : 0

  // Filter products by unit for dropdowns
  const bulkProducts = products.filter(p => p.unit === 'KG')
  const bottleProducts = products.filter(p => p.unit === 'PIECES')

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 w-full sm:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search dispensing records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex gap-3 flex-wrap">
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Locations</option>
            {locations.map(loc => (
              <option key={loc.id} value={loc.id}>{loc.name}</option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Start date"
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="End date"
          />

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Record Dispensing</span>
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Total Dispensing</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalDispensing}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Bulk Used (KG)</p>
          <p className="text-2xl font-bold text-orange-600 mt-1">{totalBulkUsed.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Bottles Produced</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{totalBottlesProduced}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Wastage %</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{wastagePercentage.toFixed(2)}%</p>
        </div>
      </div>

      {/* Dispensing List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bulk Product
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bottle Product
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Used / Produced
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Wastage
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Batch
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-3"></div>
                      Loading dispensing records...
                    </div>
                  </td>
                </tr>
              ) : filteredDispensing.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    No dispensing records found
                  </td>
                </tr>
              ) : (
                filteredDispensing.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(record.dispense_date)}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{record.bulk_product.name}</p>
                      <p className="text-xs text-red-600">-{record.bulk_quantity_used} KG</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{record.bottle_product.name}</p>
                      <p className="text-xs text-green-600">+{record.bottles_produced} bottles</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {record.location.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <p>{record.bulk_quantity_used} KG → {record.bottles_produced} bottles</p>
                      {record.fill_size_ml && (
                        <p className="text-xs text-gray-500">{record.fill_size_ml}ML each</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {record.wastage > 0 ? (
                        <span className="text-sm font-medium text-yellow-600">{record.wastage} KG</span>
                      ) : (
                        <span className="text-sm text-gray-400">None</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {record.batch_number || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Dispensing Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <Beaker className="w-5 h-5" />
                  Record Dispensing
                </h3>
                <p className="text-sm text-gray-500 mt-1">Dispense bulk oil into bottles</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formErrors.submit && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{formErrors.submit}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Location */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location *
                  </label>
                  <select
                    value={formData.locationId}
                    onChange={(e) => setFormData({ ...formData, locationId: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.locationId ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select location</option>
                    {locations.map(location => (
                      <option key={location.id} value={location.id}>{location.name}</option>
                    ))}
                  </select>
                  {formErrors.locationId && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.locationId}</p>
                  )}
                </div>

                {/* Bulk Product */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bulk Product (KG) *
                  </label>
                  <select
                    value={formData.bulkProductId}
                    onChange={(e) => setFormData({ ...formData, bulkProductId: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.bulkProductId ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select bulk product</option>
                    {bulkProducts.map(product => (
                      <option key={product.id} value={product.id}>{product.name}</option>
                    ))}
                  </select>
                  {formErrors.bulkProductId && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.bulkProductId}</p>
                  )}
                </div>

                {/* Bottle Product */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bottle Product (PIECES) *
                  </label>
                  <select
                    value={formData.bottleProductId}
                    onChange={(e) => setFormData({ ...formData, bottleProductId: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.bottleProductId ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select bottle product</option>
                    {bottleProducts.map(product => (
                      <option key={product.id} value={product.id}>{product.name}</option>
                    ))}
                  </select>
                  {formErrors.bottleProductId && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.bottleProductId}</p>
                  )}
                </div>

                {/* Bulk Quantity Used */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bulk Quantity Used (KG) *
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={formData.bulkQuantityUsed}
                    onChange={(e) => setFormData({ ...formData, bulkQuantityUsed: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.bulkQuantityUsed ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="0.000"
                  />
                  {formErrors.bulkQuantityUsed && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.bulkQuantityUsed}</p>
                  )}
                </div>

                {/* Bottles Produced */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bottles Produced *
                  </label>
                  <input
                    type="number"
                    value={formData.bottlesProduced}
                    onChange={(e) => setFormData({ ...formData, bottlesProduced: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.bottlesProduced ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="0"
                  />
                  {formErrors.bottlesProduced && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.bottlesProduced}</p>
                  )}
                </div>

                {/* Fill Size */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fill Size (ML)
                  </label>
                  <input
                    type="number"
                    value={formData.fillSizeML}
                    onChange={(e) => setFormData({ ...formData, fillSizeML: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="50"
                  />
                </div>

                {/* Wastage */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Wastage (KG)
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={formData.wastage}
                    onChange={(e) => setFormData({ ...formData, wastage: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.000"
                  />
                </div>

                {/* Dispense Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Dispense Date
                  </label>
                  <input
                    type="date"
                    value={formData.dispenseDate}
                    onChange={(e) => setFormData({ ...formData, dispenseDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Batch Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Batch Number
                  </label>
                  <input
                    type="text"
                    value={formData.batchNumber}
                    onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="BATCH-001"
                  />
                </div>

                {/* Notes */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Production notes..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Recording...
                    </>
                  ) : (
                    <>
                      <Beaker className="w-4 h-4" />
                      Record Dispensing
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
