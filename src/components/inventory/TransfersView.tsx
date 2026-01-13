import React, { useState, useEffect } from 'react'
import { Plus, Search, ArrowRightLeft, CheckCircle, XCircle, Clock, Ban, X, AlertCircle } from 'lucide-react'
import {
  getTransfers,
  createTransfer,
  approveTransfer,
  completeTransfer,
  rejectTransfer,
  cancelTransfer,
  getProducts,
  getLocations,
  Product,
  Location
} from '../../utils/api/inventory'

interface Transfer {
  id: string
  product: {
    name: string
    unit: string
  }
  from_location: {
    name: string
    code: string
  }
  to_location: {
    name: string
    code: string
  }
  quantity: number
  status: 'Pending' | 'In Transit' | 'Completed' | 'Rejected' | 'Cancelled'
  requested_by: string
  approved_by?: string
  request_date: string
  completed_date?: string
  notes?: string
}

export function TransfersView() {
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showActionModal, setShowActionModal] = useState(false)
  const [selectedTransfer, setSelectedTransfer] = useState<Transfer | null>(null)
  const [actionType, setActionType] = useState<'approve' | 'complete' | 'reject' | 'cancel'>('approve')
  const [actionReason, setActionReason] = useState('')

  // Filters
  const [statusFilter, setStatusFilter] = useState('all')
  const [locationFilter, setLocationFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  // Form state
  const [formData, setFormData] = useState({
    productId: '',
    fromLocationId: '',
    toLocationId: '',
    quantity: '',
    notes: ''
  })
  const [formErrors, setFormErrors] = useState<any>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadData()
  }, [statusFilter, locationFilter])

  const loadData = async () => {
    try {
      setLoading(true)

      const filters: any = {}
      if (statusFilter !== 'all') filters.status = statusFilter
      if (locationFilter !== 'all') {
        filters.from_location_id = locationFilter
      }

      const [transfersResult, productsResult, locationsResult] = await Promise.all([
        getTransfers(filters),
        getProducts(),
        getLocations()
      ])

      if (transfersResult.success && transfersResult.data) {
        setTransfers(transfersResult.data)
      }

      if (productsResult.success && productsResult.data) {
        setProducts(productsResult.data)
      }

      if (locationsResult.success && locationsResult.data) {
        setLocations(locationsResult.data)
      }

    } catch (error) {
      console.error('Error loading transfers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    const errors: any = {}
    if (!formData.productId) errors.productId = 'Product is required'
    if (!formData.fromLocationId) errors.fromLocationId = 'Source location is required'
    if (!formData.toLocationId) errors.toLocationId = 'Destination location is required'
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) errors.quantity = 'Valid quantity required'
    if (formData.fromLocationId === formData.toLocationId) {
      errors.toLocationId = 'Source and destination must be different'
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      setSubmitting(true)
      setFormErrors({})

      const result = await createTransfer({
        productId: formData.productId,
        fromLocationId: formData.fromLocationId,
        toLocationId: formData.toLocationId,
        quantity: parseFloat(formData.quantity),
        notes: formData.notes || undefined
      })

      if (result.success) {
        setShowCreateModal(false)
        setFormData({
          productId: '',
          fromLocationId: '',
          toLocationId: '',
          quantity: '',
          notes: ''
        })
        loadData()
        alert('Transfer request created successfully!')
      } else {
        setFormErrors({ submit: result.error || 'Failed to create transfer' })
      }
    } catch (error) {
      console.error('Error creating transfer:', error)
      setFormErrors({ submit: String(error) })
    } finally {
      setSubmitting(false)
    }
  }

  const handleAction = async () => {
    if (!selectedTransfer) return

    try {
      setSubmitting(true)
      let result

      switch (actionType) {
        case 'approve':
          result = await approveTransfer(selectedTransfer.id)
          break
        case 'complete':
          result = await completeTransfer(selectedTransfer.id)
          break
        case 'reject':
          result = await rejectTransfer(selectedTransfer.id, actionReason)
          break
        case 'cancel':
          result = await cancelTransfer(selectedTransfer.id, actionReason)
          break
      }

      if (result.success) {
        setShowActionModal(false)
        setSelectedTransfer(null)
        setActionReason('')
        loadData()
        
        const messages = {
          approve: 'Transfer approved successfully!',
          complete: 'Transfer completed! Inventory has been updated.',
          reject: 'Transfer rejected.',
          cancel: 'Transfer cancelled.'
        }
        alert(messages[actionType])
      } else {
        alert('Error: ' + (result.error || 'Action failed'))
      }
    } catch (error) {
      console.error('Error performing action:', error)
      alert('Error: ' + String(error))
    } finally {
      setSubmitting(false)
    }
  }

  const openActionModal = (transfer: Transfer, action: typeof actionType) => {
    setSelectedTransfer(transfer)
    setActionType(action)
    setActionReason('')
    setShowActionModal(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'In Transit': 'bg-blue-100 text-blue-800',
      'Completed': 'bg-green-100 text-green-800',
      'Rejected': 'bg-red-100 text-red-800',
      'Cancelled': 'bg-gray-100 text-gray-800'
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  const filteredTransfers = transfers.filter(transfer => {
    if (searchTerm && !transfer.product.name.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false
    }
    return true
  })

  // Calculate stats
  const pendingCount = transfers.filter(t => t.status === 'Pending').length
  const inTransitCount = transfers.filter(t => t.status === 'In Transit').length
  const completedCount = transfers.filter(t => t.status === 'Completed').length

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 w-full sm:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search transfers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex gap-3 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Transit">In Transit</option>
            <option value="Completed">Completed</option>
            <option value="Rejected">Rejected</option>
            <option value="Cancelled">Cancelled</option>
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

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">New Transfer</span>
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Pending</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{pendingCount}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">In Transit</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{inTransitCount}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Completed</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{completedCount}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Total Transfers</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{filteredTransfers.length}</p>
        </div>
      </div>

      {/* Transfers List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  From → To
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Requested
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-3"></div>
                      Loading transfers...
                    </div>
                  </td>
                </tr>
              ) : filteredTransfers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No transfers found
                  </td>
                </tr>
              ) : (
                filteredTransfers.map((transfer) => (
                  <tr key={transfer.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(transfer.status)}`}>
                        {transfer.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{transfer.product.name}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="font-medium">{transfer.from_location.name}</span>
                        <ArrowRightLeft className="w-4 h-4" />
                        <span className="font-medium">{transfer.to_location.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {transfer.quantity} {transfer.product.unit}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <p>{formatDate(transfer.request_date)}</p>
                      <p className="text-xs text-gray-500">by {transfer.requested_by}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {transfer.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => openActionModal(transfer, 'approve')}
                              className="p-1 text-green-600 hover:bg-green-50 rounded"
                              title="Approve"
                            >
                              <CheckCircle className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => openActionModal(transfer, 'reject')}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="Reject"
                            >
                              <XCircle className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => openActionModal(transfer, 'cancel')}
                              className="p-1 text-gray-600 hover:bg-gray-50 rounded"
                              title="Cancel"
                            >
                              <Ban className="w-5 h-5" />
                            </button>
                          </>
                        )}
                        {(transfer.status === 'Pending' || transfer.status === 'In Transit') && (
                          <button
                            onClick={() => openActionModal(transfer, 'complete')}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="Complete Transfer"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                        )}
                        {transfer.status === 'In Transit' && (
                          <button
                            onClick={() => openActionModal(transfer, 'cancel')}
                            className="p-1 text-gray-600 hover:bg-gray-50 rounded"
                            title="Cancel"
                          >
                            <Ban className="w-5 h-5" />
                          </button>
                        )}
                        {['Completed', 'Rejected', 'Cancelled'].includes(transfer.status) && (
                          <span className="text-xs text-gray-400 px-2 py-1">No actions</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Transfer Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Create Transfer Request</h3>
                <p className="text-sm text-gray-500 mt-1">Move stock between locations</p>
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
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {formErrors.submit}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Product */}
                <div className="md:col-span-2">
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
                    <option value="">Select a product</option>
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

                {/* From Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    From Location *
                  </label>
                  <select
                    value={formData.fromLocationId}
                    onChange={(e) => setFormData({ ...formData, fromLocationId: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.fromLocationId ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select source</option>
                    {locations.map(location => (
                      <option key={location.id} value={location.id}>{location.name}</option>
                    ))}
                  </select>
                  {formErrors.fromLocationId && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.fromLocationId}</p>
                  )}
                </div>

                {/* To Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    To Location *
                  </label>
                  <select
                    value={formData.toLocationId}
                    onChange={(e) => setFormData({ ...formData, toLocationId: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.toLocationId ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select destination</option>
                    {locations.map(location => (
                      <option key={location.id} value={location.id}>{location.name}</option>
                    ))}
                  </select>
                  {formErrors.toLocationId && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.toLocationId}</p>
                  )}
                </div>

                {/* Quantity */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.quantity ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="0.000"
                  />
                  {formErrors.quantity && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.quantity}</p>
                  )}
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
                    placeholder="Reason for transfer, special instructions, etc."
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
                      Creating...
                    </>
                  ) : (
                    'Create Transfer'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Action Modal */}
      {showActionModal && selectedTransfer && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {actionType === 'approve' && 'Approve Transfer'}
                {actionType === 'complete' && 'Complete Transfer'}
                {actionType === 'reject' && 'Reject Transfer'}
                {actionType === 'cancel' && 'Cancel Transfer'}
              </h3>

              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  <strong>{selectedTransfer.product.name}</strong>
                </p>
                <p className="text-sm text-gray-600">
                  {selectedTransfer.quantity} {selectedTransfer.product.unit}
                </p>
                <p className="text-sm text-gray-600">
                  From <strong>{selectedTransfer.from_location.name}</strong> to <strong>{selectedTransfer.to_location.name}</strong>
                </p>
              </div>

              {(actionType === 'reject' || actionType === 'cancel') && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason (optional)
                  </label>
                  <textarea
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Why are you rejecting/cancelling this transfer?"
                  />
                </div>
              )}

              {actionType === 'complete' && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex gap-2">
                    <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-700">
                      <p className="font-medium">This action will:</p>
                      <ul className="mt-1 list-disc list-inside space-y-1">
                        <li>Decrease stock at {selectedTransfer.from_location.name}</li>
                        <li>Increase stock at {selectedTransfer.to_location.name}</li>
                        <li>Mark transfer as completed</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowActionModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAction}
                  className={`px-6 py-2 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 ${
                    actionType === 'approve' ? 'bg-green-600 hover:bg-green-700' :
                    actionType === 'complete' ? 'bg-blue-600 hover:bg-blue-700' :
                    actionType === 'reject' ? 'bg-red-600 hover:bg-red-700' :
                    'bg-gray-600 hover:bg-gray-700'
                  }`}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      {actionType === 'approve' && 'Approve'}
                      {actionType === 'complete' && 'Complete'}
                      {actionType === 'reject' && 'Reject'}
                      {actionType === 'cancel' && 'Cancel'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
