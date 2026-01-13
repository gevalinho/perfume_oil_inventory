import React, { useState, useEffect } from 'react'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import { Plus, Trash2, Package } from 'lucide-react'

interface BulkItem {
  id: string
  name: string
  quantityKg: number
  originalQuantityKg: number
  pricePerKg: number
  supplier: string
  batchNumber: string
  createdAt: string
  updatedAt: string
}

interface BulkInventoryProps {
  onUpdate: () => void
}

export function BulkInventory({ onUpdate }: BulkInventoryProps) {
  const [items, setItems] = useState<BulkItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    quantityKg: '',
    pricePerKg: '',
    supplier: '',
    batchNumber: ''
  })

  useEffect(() => {
    fetchBulkInventory()
  }, [])

  const fetchBulkInventory = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/bulk-inventory`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const result = await response.json()
      if (result.success) {
        setItems(result.data)
      } else {
        console.error('Error fetching bulk inventory:', result.error)
      }
    } catch (error) {
      console.error('Error fetching bulk inventory:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/bulk-inventory`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      )
      const result = await response.json()
      if (result.success) {
        setFormData({ name: '', quantityKg: '', pricePerKg: '', supplier: '', batchNumber: '' })
        setShowForm(false)
        fetchBulkInventory()
        onUpdate()
      } else {
        alert('Error adding bulk inventory: ' + result.error)
      }
    } catch (error) {
      console.error('Error adding bulk inventory:', error)
      alert('Error adding bulk inventory')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this bulk item?')) return
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/bulk-inventory/${id}`,
        {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const result = await response.json()
      if (result.success) {
        fetchBulkInventory()
        onUpdate()
      } else {
        alert('Error deleting item: ' + result.error)
      }
    } catch (error) {
      console.error('Error deleting item:', error)
      alert('Error deleting item')
    }
  }

  if (loading) {
    return <div className="text-center py-8 text-gray-600">Loading...</div>
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex-1">
          <h2 className="text-gray-900 text-lg sm:text-xl">Bulk Inventory</h2>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">Manage your bulk perfume purchases</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
          Add Bulk Item
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 rounded-lg p-4 sm:p-6 mb-6 border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 mb-2 text-sm sm:text-base">Perfume Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                placeholder="e.g., Rose Essential Oil"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2 text-sm sm:text-base">Quantity (KG)</label>
              <input
                type="number"
                step="0.001"
                required
                value={formData.quantityKg}
                onChange={(e) => setFormData({ ...formData, quantityKg: e.target.value })}
                className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                placeholder="e.g., 100"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2 text-sm sm:text-base">Price per KG</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.pricePerKg}
                onChange={(e) => setFormData({ ...formData, pricePerKg: e.target.value })}
                className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                placeholder="e.g., 150.00"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2 text-sm sm:text-base">Supplier</label>
              <input
                type="text"
                required
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                placeholder="e.g., Fragrance Wholesale Ltd"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2 text-sm sm:text-base">Batch Number</label>
              <input
                type="text"
                required
                value={formData.batchNumber}
                onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                placeholder="e.g., BATCH-2026-001"
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
            >
              Add Item
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm sm:text-base"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-sm sm:text-base">No bulk inventory items yet</p>
          <p className="text-gray-500 mt-1 text-xs sm:text-sm">Add your first bulk purchase to get started</p>
        </div>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="block md:hidden space-y-4">
            {items.map((item) => {
              const percentRemaining = (item.quantityKg / item.originalQuantityKg) * 100
              const totalValue = item.quantityKg * item.pricePerKg
              return (
                <div key={item.id} className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="text-gray-900 text-base">{item.name}</h3>
                      <p className="text-gray-600 text-sm mt-1">Batch: {item.batchNumber}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-600 hover:text-red-700 transition-colors ml-2"
                      title="Delete"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Quantity:</span>
                      <span className="text-gray-900">{item.quantityKg.toFixed(2)} / {item.originalQuantityKg.toFixed(2)} KG</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          percentRemaining > 50 ? 'bg-green-500' : 
                          percentRemaining > 25 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${percentRemaining}%` }}
                      />
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Price/KG:</span>
                      <span className="text-gray-900">${item.pricePerKg.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Value:</span>
                      <span className="text-gray-900">${totalValue.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Supplier:</span>
                      <span className="text-gray-900">{item.supplier}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-gray-600">Status:</span>
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs ${
                        percentRemaining > 50 ? 'bg-green-100 text-green-800' :
                        percentRemaining > 25 ? 'bg-yellow-100 text-yellow-800' :
                        percentRemaining > 0 ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {percentRemaining > 50 ? 'Good Stock' :
                         percentRemaining > 25 ? 'Low Stock' :
                         percentRemaining > 0 ? 'Critical' : 'Empty'}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 text-gray-700">Current / Original (KG)</th>
                  <th className="text-left py-3 px-4 text-gray-700">Price/KG</th>
                  <th className="text-left py-3 px-4 text-gray-700">Total Value</th>
                  <th className="text-left py-3 px-4 text-gray-700">Supplier</th>
                  <th className="text-left py-3 px-4 text-gray-700">Batch #</th>
                  <th className="text-left py-3 px-4 text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const percentRemaining = (item.quantityKg / item.originalQuantityKg) * 100
                  const totalValue = item.quantityKg * item.pricePerKg
                  return (
                    <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">{item.name}</td>
                      <td className="py-3 px-4">
                        <div className="text-gray-900">{item.quantityKg.toFixed(2)} / {item.originalQuantityKg.toFixed(2)}</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                          <div
                            className={`h-2 rounded-full ${
                              percentRemaining > 50 ? 'bg-green-500' : 
                              percentRemaining > 25 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${percentRemaining}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-900">${item.pricePerKg.toFixed(2)}</td>
                      <td className="py-3 px-4 text-gray-900">${totalValue.toFixed(2)}</td>
                      <td className="py-3 px-4 text-gray-600">{item.supplier}</td>
                      <td className="py-3 px-4 text-gray-600">{item.batchNumber}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs ${
                          percentRemaining > 50 ? 'bg-green-100 text-green-800' :
                          percentRemaining > 25 ? 'bg-yellow-100 text-yellow-800' :
                          percentRemaining > 0 ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {percentRemaining > 50 ? 'Good Stock' :
                           percentRemaining > 25 ? 'Low Stock' :
                           percentRemaining > 0 ? 'Critical' : 'Empty'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-red-600 hover:text-red-700 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}