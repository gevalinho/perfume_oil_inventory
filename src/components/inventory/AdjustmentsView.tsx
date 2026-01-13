import React, { useState, useEffect } from 'react'
import { Plus, Search, Edit3, X, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react'
import {
  getAdjustments,
  createAdjustment,
  getProducts,
  getLocations,
  getCommonReasons,
  Product,
  Location
} from '../../utils/api/inventory'

interface Adjustment {
  id: string
  product: {
    name: string
    unit: string
  }
  location: {
    name: string
  }
  adjustment_type: string
  quantity_before: number
  quantity_after: number
  quantity_change: number
  reason: string
  adjustment_date: string
  reference_number?: string
  notes?: string
  created_by: string
  created_at: string
}

export function AdjustmentsView() {
  const [adjustments, setAdjustments] = useState<Adjustment[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [commonReasons, setCommonReasons] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Filters
  const [typeFilter, setTypeFilter] = useState('all')
  const [locationFilter, setLocationFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Form state
  const [adjustmentMethod, setAdjustmentMethod] = useState<'newQuantity' | 'change'>('newQuantity')
  const [formData, setFormData] = useState({
    locationId: '',
    productId: '',
    adjustmentType: 'Stock Count',
    quantityAfter: '',
    quantityChange: '',
    reason: '',
    adjustmentDate: new Date().toISOString().split('T')[0],
    referenceNumber: '',
    notes: ''
  })

  const [currentQuantity, setCurrentQuantity] = useState<number | null>(null)
  const [formErrors, setFormErrors] = useState<any>({})
  const [submitting, setSubmitting] = useState(false)

  const adjustmentTypes = [
    'Stock Count',
    'Damage',
    'Wastage',
    'Return',
    'Correction',
    'Other'
  ]

  useEffect(() => {
    loadData()
  }, [typeFilter, locationFilter, startDate, endDate])

  useEffect(() => {
    // Load current quantity when product and location are selected
    if (formData.productId && formData.locationId) {
      loadCurrentQuantity()
    } else {
      setCurrentQuantity(null)
    }
  }, [formData.productId, formData.locationId])

  const loadData = async () => {
    try {
      setLoading(true)

      const filters: any = {}
      if (typeFilter !== 'all') filters.adjustment_type = typeFilter
      if (locationFilter !== 'all') filters.location_id = locationFilter
      if (startDate) filters.start_date = startDate
      if (endDate) filters.end_date = endDate

      const [adjustmentsResult, productsResult, locationsResult, reasonsResult] = await Promise.all([
        getAdjustments(filters),
        getProducts(),
        getLocations(),
        getCommonReasons(20)
      ])

      if (adjustmentsResult.success && adjustmentsResult.data) {
        setAdjustments(adjustmentsResult.data)
      }

      if (productsResult.success && productsResult.data) {
        setProducts(productsResult.data)
      }

      if (locationsResult.success && locationsResult.data) {
        setLocations(locationsResult.data)
      }

      if (reasonsResult.success && reasonsResult.data) {
        setCommonReasons(reasonsResult.data)
      }

    } catch (error) {
      console.error('Error loading adjustments:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCurrentQuantity = async () => {
    try {
      // Find the product in our products list to get inventory
      const product = products.find(p => p.id === formData.productId)
      if (product && product.locations) {
        const location = locations.find(l => l.id === formData.locationId)
        if (location) {
          const locationKey = location.code.toLowerCase()
          const qty = (product.locations as any)[locationKey] || 0
          setCurrentQuantity(qty)
        }
      }
    } catch (error) {
      console.error('Error loading current quantity:', error)
      setCurrentQuantity(null)
    }
  }

  const calculatePreview = () => {
    if (currentQuantity === null) return null

    if (adjustmentMethod === 'newQuantity' && formData.quantityAfter) {
      const newQty = parseFloat(formData.quantityAfter)
      const change = newQty - currentQuantity
      return { newQty, change }
    } else if (adjustmentMethod === 'change' && formData.quantityChange) {
      const change = parseFloat(formData.quantityChange)
      const newQty = currentQuantity + change
      return { newQty, change }
    }

    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    const errors: any = {}
    if (!formData.locationId) errors.locationId = 'Location is required'
    if (!formData.productId) errors.productId = 'Product is required'
    if (!formData.adjustmentType) errors.adjustmentType = 'Adjustment type is required'
    if (!formData.reason || !formData.reason.trim()) {
      errors.reason = 'Reason is required'
    }

    if (adjustmentMethod === 'newQuantity') {
      if (!formData.quantityAfter || formData.quantityAfter === '') {
        errors.quantityAfter = 'New quantity is required'
      } else if (parseFloat(formData.quantityAfter) < 0) {
        errors.quantityAfter = 'Quantity cannot be negative'
      }
    } else {
      if (!formData.quantityChange || formData.quantityChange === '') {
        errors.quantityChange = 'Quantity change is required'
      }
    }

    const preview = calculatePreview()
    if (preview && preview.newQty < 0) {
      errors.submit = `Adjustment would result in negative inventory: ${preview.newQty}`
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      setSubmitting(true)
      setFormErrors({})

      const adjustmentData: any = {
        locationId: formData.locationId,
        productId: formData.productId,
        adjustmentType: formData.adjustmentType,
        reason: formData.reason.trim(),
        adjustmentDate: formData.adjustmentDate,
        referenceNumber: formData.referenceNumber || undefined,
        notes: formData.notes || undefined
      }

      if (adjustmentMethod === 'newQuantity') {
        adjustmentData.quantityAfter = parseFloat(formData.quantityAfter)
      } else {
        adjustmentData.quantityChange = parseFloat(formData.quantityChange)
      }

      const result = await createAdjustment(adjustmentData)

      if (result.success) {
        setShowCreateModal(false)
        setFormData({
          locationId: '',
          productId: '',
          adjustmentType: 'Stock Count',
          quantityAfter: '',
          quantityChange: '',
          reason: '',
          adjustmentDate: new Date().toISOString().split('T')[0],
          referenceNumber: '',
          notes: ''
        })
        setCurrentQuantity(null)
        setAdjustmentMethod('newQuantity')
        loadData()
        alert('Adjustment recorded successfully! Inventory updated.')
      } else {
        setFormErrors({ submit: result.error || 'Failed to record adjustment' })
      }
    } catch (error) {
      console.error('Error creating adjustment:', error)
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

  const getTypeColor = (type: string) => {
    const colors: any = {
      'Stock Count': 'bg-blue-100 text-blue-800',
      'Damage': 'bg-red-100 text-red-800',
      'Wastage': 'bg-orange-100 text-orange-800',
      'Return': 'bg-green-100 text-green-800',
      'Correction': 'bg-yellow-100 text-yellow-800',
      'Other': 'bg-gray-100 text-gray-800'
    }
    return colors[type] || 'bg-gray-100 text-gray-800'
  }

  const filteredAdjustments = adjustments.filter(adj => {
    if (searchTerm && 
        !adj.product.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !adj.reason.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false
    }
    return true
  })

  // Calculate stats
  const totalAdjustments = filteredAdjustments.length
  const increases = filteredAdjustments.filter(a => a.quantity_change > 0).length
  const decreases = filteredAdjustments.filter(a => a.quantity_change < 0).length
  const totalChange = filteredAdjustments.reduce((sum, a) => sum + a.quantity_change, 0)

  const preview = calculatePreview()
  const selectedProduct = products.find(p => p.id === formData.productId)

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 w-full sm:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search adjustments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex gap-3 flex-wrap">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Types</option>
            {adjustmentTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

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
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Record Adjustment</span>
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Total Adjustments</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalAdjustments}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Increases</p>
          <p className="text-2xl font-bold text-green-600 mt-1 flex items-center gap-1">
            <TrendingUp className="w-5 h-5" />
            {increases}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Decreases</p>
          <p className="text-2xl font-bold text-red-600 mt-1 flex items-center gap-1">
            <TrendingDown className="w-5 h-5" />
            {decreases}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Net Change</p>
          <p className={`text-2xl font-bold mt-1 ${totalChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {totalChange >= 0 ? '+' : ''}{totalChange.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Adjustments List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Before → After
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Change
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reason
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-3"></div>
                      Loading adjustments...
                    </div>
                  </td>
                </tr>
              ) : filteredAdjustments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    No adjustments found
                  </td>
                </tr>
              ) : (
                filteredAdjustments.map((adj) => (
                  <tr key={adj.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(adj.adjustment_date)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(adj.adjustment_type)}`}>
                        {adj.adjustment_type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{adj.product.name}</p>
                      <p className="text-xs text-gray-500">{adj.product.unit}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {adj.location.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {adj.quantity_before.toFixed(2)} → {adj.quantity_after.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-semibold ${adj.quantity_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {adj.quantity_change >= 0 ? '+' : ''}{adj.quantity_change.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                      {adj.reason}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Adjustment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <Edit3 className="w-5 h-5" />
                  Record Stock Adjustment
                </h3>
                <p className="text-sm text-gray-500 mt-1">Adjust inventory quantities with reason</p>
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
                <div>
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

                {/* Product */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product *
                  </label>
                  <select
                    value={formData.productId}
                    onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.productId ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select product</option>
                    {products.map(product => (
                      <option key={product.id} value={product.id}>
                        {product.name} ({product.unit})
                      </option>
                    ))}
                  </select>
                  {formErrors.productId && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.productId}</p>
                  )}
                </div>

                {/* Current Quantity Display */}
                {currentQuantity !== null && (
                  <div className="md:col-span-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm font-medium text-blue-900">
                      Current Quantity: <span className="text-lg">{currentQuantity.toFixed(2)}</span> {selectedProduct?.unit}
                    </p>
                  </div>
                )}

                {/* Adjustment Type */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Adjustment Type *
                  </label>
                  <select
                    value={formData.adjustmentType}
                    onChange={(e) => setFormData({ ...formData, adjustmentType: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.adjustmentType ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    {adjustmentTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                {/* Adjustment Method Toggle */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Adjustment Method
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="adjustmentMethod"
                        checked={adjustmentMethod === 'newQuantity'}
                        onChange={() => setAdjustmentMethod('newQuantity')}
                        className="mr-2"
                      />
                      <span className="text-sm">Enter New Quantity</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="adjustmentMethod"
                        checked={adjustmentMethod === 'change'}
                        onChange={() => setAdjustmentMethod('change')}
                        className="mr-2"
                      />
                      <span className="text-sm">Enter Change Amount (+/-)</span>
                    </label>
                  </div>
                </div>

                {/* Quantity Input (based on method) */}
                {adjustmentMethod === 'newQuantity' ? (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      New Quantity *
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      value={formData.quantityAfter}
                      onChange={(e) => setFormData({ ...formData, quantityAfter: e.target.value })}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        formErrors.quantityAfter ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Enter new quantity after adjustment"
                    />
                    {formErrors.quantityAfter && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.quantityAfter}</p>
                    )}
                  </div>
                ) : (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quantity Change * (Use - for decrease, + for increase)
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      value={formData.quantityChange}
                      onChange={(e) => setFormData({ ...formData, quantityChange: e.target.value })}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        formErrors.quantityChange ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="e.g., -5 for decrease or +5 for increase"
                    />
                    {formErrors.quantityChange && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.quantityChange}</p>
                    )}
                  </div>
                )}

                {/* Preview */}
                {preview && (
                  <div className="md:col-span-2 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-600">
                        Before: <span className="font-semibold">{currentQuantity?.toFixed(2)}</span>
                      </span>
                      <span className="text-gray-400">→</span>
                      <span className="text-gray-600">
                        After: <span className="font-semibold">{preview.newQty.toFixed(2)}</span>
                      </span>
                      <span className="text-gray-400">|</span>
                      <span className={`font-semibold ${preview.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {preview.change >= 0 ? '+' : ''}{preview.change.toFixed(2)} {selectedProduct?.unit}
                      </span>
                    </div>
                  </div>
                )}

                {/* Reason */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason * (Required for all adjustments)
                  </label>
                  <input
                    type="text"
                    list="common-reasons"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.reason ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="e.g., Monthly stock count, Damaged during handling"
                  />
                  <datalist id="common-reasons">
                    {commonReasons.map((reason, idx) => (
                      <option key={idx} value={reason} />
                    ))}
                  </datalist>
                  {formErrors.reason && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.reason}</p>
                  )}
                  {commonReasons.length > 0 && (
                    <p className="mt-1 text-xs text-gray-500">
                      Start typing or select from common reasons
                    </p>
                  )}
                </div>

                {/* Reference Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reference Number
                  </label>
                  <input
                    type="text"
                    value={formData.referenceNumber}
                    onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="COUNT-2026-01"
                  />
                </div>

                {/* Adjustment Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Adjustment Date
                  </label>
                  <input
                    type="date"
                    value={formData.adjustmentDate}
                    onChange={(e) => setFormData({ ...formData, adjustmentDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                    placeholder="Additional details about this adjustment..."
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
                      <Edit3 className="w-4 h-4" />
                      Record Adjustment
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
