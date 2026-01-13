import React, { useState, useEffect } from 'react'
import { Plus, Search, Trash2, X, DollarSign, ShoppingCart } from 'lucide-react'
import {
  getSales,
  createSale,
  getProducts,
  getLocations,
  getRecentCustomers,
  Product,
  Location
} from '../../utils/api/inventory'

interface Sale {
  id: string
  location: {
    name: string
  }
  customer_name: string
  customer_email?: string
  customer_phone?: string
  sale_date: string
  subtotal: number
  discount: number
  total_amount: number
  payment_status: string
  payment_method?: string
  zoho_invoice_id?: string
  notes?: string
  created_at: string
}

interface SaleItem {
  productId: string
  productName?: string
  quantity: string
  unitPrice: string
  discount: string
}

export function SalesView() {
  const [sales, setSales] = useState<Sale[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [recentCustomers, setRecentCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Filters
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all')
  const [locationFilter, setLocationFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Form state
  const [formData, setFormData] = useState({
    locationId: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    saleDate: new Date().toISOString().split('T')[0],
    paymentStatus: 'Pending',
    paymentMethod: '',
    zohoInvoiceId: '',
    notes: ''
  })

  const [saleItems, setSaleItems] = useState<SaleItem[]>([
    { productId: '', quantity: '', unitPrice: '', discount: '0' }
  ])

  const [formErrors, setFormErrors] = useState<any>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadData()
  }, [paymentStatusFilter, locationFilter, startDate, endDate])

  const loadData = async () => {
    try {
      setLoading(true)

      const filters: any = {}
      if (paymentStatusFilter !== 'all') filters.payment_status = paymentStatusFilter
      if (locationFilter !== 'all') filters.location_id = locationFilter
      if (startDate) filters.start_date = startDate
      if (endDate) filters.end_date = endDate

      const [salesResult, productsResult, locationsResult, customersResult] = await Promise.all([
        getSales(filters),
        getProducts(),
        getLocations(),
        getRecentCustomers()
      ])

      if (salesResult.success && salesResult.data) {
        setSales(salesResult.data)
      }

      if (productsResult.success && productsResult.data) {
        setProducts(productsResult.data)
      }

      if (locationsResult.success && locationsResult.data) {
        setLocations(locationsResult.data)
      }

      if (customersResult.success && customersResult.data) {
        setRecentCustomers(customersResult.data)
      }

    } catch (error) {
      console.error('Error loading sales:', error)
    } finally {
      setLoading(false)
    }
  }

  const addItem = () => {
    setSaleItems([...saleItems, { productId: '', quantity: '', unitPrice: '', discount: '0' }])
  }

  const removeItem = (index: number) => {
    if (saleItems.length > 1) {
      setSaleItems(saleItems.filter((_, i) => i !== index))
    }
  }

  const updateItem = (index: number, field: keyof SaleItem, value: string) => {
    const updated = [...saleItems]
    updated[index][field] = value

    // Auto-fill unit price from product WAC when product is selected
    if (field === 'productId' && value) {
      const product = products.find(p => p.id === value)
      if (product && !updated[index].unitPrice) {
        // Set default selling price as WAC * 1.5 (50% markup)
        updated[index].unitPrice = (product.wac * 1.5).toFixed(2)
      }
    }

    setSaleItems(updated)
  }

  const calculateItemTotal = (item: SaleItem) => {
    const qty = parseFloat(item.quantity) || 0
    const price = parseFloat(item.unitPrice) || 0
    const disc = parseFloat(item.discount) || 0
    return (qty * price) - disc
  }

  const calculateTotals = () => {
    const subtotal = saleItems.reduce((sum, item) => {
      const qty = parseFloat(item.quantity) || 0
      const price = parseFloat(item.unitPrice) || 0
      return sum + (qty * price)
    }, 0)

    const totalDiscount = saleItems.reduce((sum, item) => {
      return sum + (parseFloat(item.discount) || 0)
    }, 0)

    const total = subtotal - totalDiscount

    return { subtotal, totalDiscount, total }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    const errors: any = {}
    if (!formData.locationId) errors.locationId = 'Location is required'
    if (!formData.customerName.trim()) errors.customerName = 'Customer name is required'

    // Validate items
    const validItems = saleItems.filter(item => 
      item.productId && parseFloat(item.quantity) > 0 && parseFloat(item.unitPrice) >= 0
    )

    if (validItems.length === 0) {
      errors.items = 'At least one valid item is required'
    }

    // Check each item
    saleItems.forEach((item, index) => {
      if (item.productId && (!item.quantity || parseFloat(item.quantity) <= 0)) {
        errors[`item_${index}_quantity`] = 'Quantity required'
      }
      if (item.productId && (!item.unitPrice || parseFloat(item.unitPrice) < 0)) {
        errors[`item_${index}_price`] = 'Price required'
      }
    })

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      setSubmitting(true)
      setFormErrors({})

      const result = await createSale({
        locationId: formData.locationId,
        customerName: formData.customerName,
        customerEmail: formData.customerEmail || undefined,
        customerPhone: formData.customerPhone || undefined,
        saleDate: formData.saleDate,
        paymentStatus: formData.paymentStatus,
        paymentMethod: formData.paymentMethod || undefined,
        zohoInvoiceId: formData.zohoInvoiceId || undefined,
        notes: formData.notes || undefined,
        items: validItems.map(item => ({
          productId: item.productId,
          quantity: parseFloat(item.quantity),
          unitPrice: parseFloat(item.unitPrice),
          discount: parseFloat(item.discount) || 0
        }))
      })

      if (result.success) {
        setShowCreateModal(false)
        // Reset form
        setFormData({
          locationId: '',
          customerName: '',
          customerEmail: '',
          customerPhone: '',
          saleDate: new Date().toISOString().split('T')[0],
          paymentStatus: 'Pending',
          paymentMethod: '',
          zohoInvoiceId: '',
          notes: ''
        })
        setSaleItems([{ productId: '', quantity: '', unitPrice: '', discount: '0' }])
        loadData()

        alert('Sale recorded successfully! Inventory updated.')
      } else {
        setFormErrors({ submit: result.error || 'Failed to record sale' })
      }
    } catch (error) {
      console.error('Error creating sale:', error)
      setFormErrors({ submit: String(error) })
    } finally {
      setSubmitting(false)
    }
  }

  const fillCustomerInfo = (customer: any) => {
    setFormData({
      ...formData,
      customerName: customer.name || '',
      customerEmail: customer.email || '',
      customerPhone: customer.phone || ''
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getPaymentStatusBadge = (status: string) => {
    const styles = {
      'Paid': 'bg-green-100 text-green-800',
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Partial': 'bg-blue-100 text-blue-800',
      'Cancelled': 'bg-gray-100 text-gray-800'
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  const filteredSales = sales.filter(sale => {
    if (searchTerm && !sale.customer_name.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false
    }
    return true
  })

  // Calculate stats
  const totalSales = filteredSales.length
  const totalRevenue = filteredSales.reduce((sum, s) => sum + s.total_amount, 0)
  const paidRevenue = filteredSales
    .filter(s => s.payment_status === 'Paid')
    .reduce((sum, s) => sum + s.total_amount, 0)
  const pendingRevenue = filteredSales
    .filter(s => s.payment_status === 'Pending')
    .reduce((sum, s) => sum + s.total_amount, 0)

  const { subtotal, totalDiscount, total } = calculateTotals()

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 w-full sm:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex gap-3 flex-wrap">
          <select
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Partial">Partial</option>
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
            <span className="hidden sm:inline">Record Sale</span>
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Total Sales</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalSales}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Total Revenue</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Paid</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{formatCurrency(paidRevenue)}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Pending</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{formatCurrency(pendingRevenue)}</p>
        </div>
      </div>

      {/* Sales List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Method
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-3"></div>
                      Loading sales...
                    </div>
                  </td>
                </tr>
              ) : filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No sales found
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(sale.sale_date)}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{sale.customer_name}</p>
                      {sale.customer_email && (
                        <p className="text-xs text-gray-500">{sale.customer_email}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {sale.location.name}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900">{formatCurrency(sale.total_amount)}</p>
                      {sale.discount > 0 && (
                        <p className="text-xs text-gray-500">Discount: {formatCurrency(sale.discount)}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusBadge(sale.payment_status)}`}>
                        {sale.payment_status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {sale.payment_method || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Sale Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-4xl w-full my-8">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10 rounded-t-lg">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Record New Sale</h3>
                <p className="text-sm text-gray-500 mt-1">Record a customer sale and update inventory</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {formErrors.submit && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {formErrors.submit}
                </div>
              )}

              {/* Customer Info */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Customer Information</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      list="customers"
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        formErrors.customerName ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Enter customer name"
                    />
                    <datalist id="customers">
                      {recentCustomers.map((customer, idx) => (
                        <option key={idx} value={customer.name} />
                      ))}
                    </datalist>
                    {formErrors.customerName && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.customerName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.customerEmail}
                      onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="customer@email.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.customerPhone}
                      onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="+234..."
                    />
                  </div>
                </div>

                {recentCustomers.length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    <span className="text-sm text-gray-600">Recent:</span>
                    {recentCustomers.slice(0, 5).map((customer, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => fillCustomerInfo(customer)}
                        className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                      >
                        {customer.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Sale Details */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Sale Details</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Sale Date
                    </label>
                    <input
                      type="date"
                      value={formData.saleDate}
                      onChange={(e) => setFormData({ ...formData, saleDate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Payment Status
                    </label>
                    <select
                      value={formData.paymentStatus}
                      onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Partial">Partial</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Payment Method
                    </label>
                    <select
                      value={formData.paymentMethod}
                      onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select method</option>
                      <option value="Cash">Cash</option>
                      <option value="Transfer">Bank Transfer</option>
                      <option value="POS">POS</option>
                      <option value="Card">Card</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Zoho Invoice ID
                    </label>
                    <input
                      type="text"
                      value={formData.zohoInvoiceId}
                      onChange={(e) => setFormData({ ...formData, zohoInvoiceId: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Optional"
                    />
                  </div>
                </div>
              </div>

              {/* Sale Items */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900">Items *</h4>
                  <button
                    type="button"
                    onClick={addItem}
                    className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Item
                  </button>
                </div>

                {formErrors.items && (
                  <p className="text-sm text-red-600">{formErrors.items}</p>
                )}

                <div className="space-y-3">
                  {saleItems.map((item, index) => {
                    const product = products.find(p => p.id === item.productId)
                    const itemTotal = calculateItemTotal(item)

                    return (
                      <div key={index} className="p-4 border border-gray-200 rounded-lg space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                          <div className="md:col-span-2">
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Product
                            </label>
                            <select
                              value={item.productId}
                              onChange={(e) => updateItem(index, 'productId', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            >
                              <option value="">Select product</option>
                              {products.map(product => (
                                <option key={product.id} value={product.id}>
                                  {product.name} ({product.unit})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Quantity
                            </label>
                            <input
                              type="number"
                              step="0.001"
                              value={item.quantity}
                              onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                              placeholder="0"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Unit Price (₦)
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={item.unitPrice}
                              onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                              placeholder="0.00"
                            />
                          </div>

                          <div className="flex items-end gap-2">
                            <div className="flex-1">
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Discount (₦)
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                value={item.discount}
                                onChange={(e) => updateItem(index, 'discount', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                placeholder="0.00"
                              />
                            </div>
                            {saleItems.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeItem(index)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {item.productId && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">
                              {product && `WAC: ${formatCurrency(product.wac)}`}
                            </span>
                            <span className="font-medium text-gray-900">
                              Item Total: {formatCurrency(itemTotal)}
                            </span>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Totals */}
              <div className="border-t border-gray-200 pt-4">
                <div className="space-y-2 max-w-sm ml-auto">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-medium">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Discount:</span>
                    <span className="font-medium text-red-600">-{formatCurrency(totalDiscount)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total:</span>
                    <span className="text-blue-600">{formatCurrency(total)}</span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Additional notes about this sale..."
                />
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 sticky bottom-0 bg-white">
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
                      <ShoppingCart className="w-4 h-4" />
                      Record Sale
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
