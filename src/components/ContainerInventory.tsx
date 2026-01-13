import React, { useState, useEffect } from 'react'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import { Plus, Trash2, Edit2, Check, X, Droplet } from 'lucide-react'

interface Container {
  id: string
  perfumeName: string
  sizeML: number
  quantity: number
  price: number
  createdAt: string
  updatedAt: string
}

interface ContainerInventoryProps {
  onUpdate: () => void
}

export function ContainerInventory({ onUpdate }: ContainerInventoryProps) {
  const [containers, setContainers] = useState<Container[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editQuantity, setEditQuantity] = useState('')

  useEffect(() => {
    fetchContainers()
  }, [])

  const fetchContainers = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/containers`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const result = await response.json()
      if (result.success) {
        setContainers(result.data)
      } else {
        console.error('Error fetching containers:', result.error)
      }
    } catch (error) {
      console.error('Error fetching containers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this container type?')) return
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/containers/${id}`,
        {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const result = await response.json()
      if (result.success) {
        fetchContainers()
        onUpdate()
      } else {
        alert('Error deleting container: ' + result.error)
      }
    } catch (error) {
      console.error('Error deleting container:', error)
      alert('Error deleting container')
    }
  }

  const startEdit = (container: Container) => {
    setEditingId(container.id)
    setEditQuantity(container.quantity.toString())
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditQuantity('')
  }

  const saveEdit = async (id: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/containers/${id}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ quantity: editQuantity })
        }
      )
      const result = await response.json()
      if (result.success) {
        setEditingId(null)
        setEditQuantity('')
        fetchContainers()
        onUpdate()
      } else {
        alert('Error updating quantity: ' + result.error)
      }
    } catch (error) {
      console.error('Error updating quantity:', error)
      alert('Error updating quantity')
    }
  }

  if (loading) {
    return <div className="text-center py-8 text-gray-600">Loading...</div>
  }

  const totalContainers = containers.reduce((sum, c) => sum + c.quantity, 0)
  const totalValue = containers.reduce((sum, c) => sum + (c.quantity * c.price), 0)

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-gray-900">Container Inventory</h2>
        <p className="text-gray-600 mt-1">Ready-to-sell containers filled from bulk inventory</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <div className="text-blue-600 mb-1">Total Container Types</div>
          <div className="text-gray-900">{containers.length}</div>
        </div>
        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <div className="text-green-600 mb-1">Total Units in Stock</div>
          <div className="text-gray-900">{totalContainers}</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
          <div className="text-purple-600 mb-1">Total Stock Value</div>
          <div className="text-gray-900">${totalValue.toFixed(2)}</div>
        </div>
      </div>

      {containers.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <Droplet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No containers in stock</p>
          <p className="text-gray-500 mt-1">Use the Dispense tab to fill containers from bulk inventory</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-gray-700">Perfume Name</th>
                <th className="text-left py-3 px-4 text-gray-700">Size (ML)</th>
                <th className="text-left py-3 px-4 text-gray-700">Quantity</th>
                <th className="text-left py-3 px-4 text-gray-700">Price/Unit</th>
                <th className="text-left py-3 px-4 text-gray-700">Total Value</th>
                <th className="text-left py-3 px-4 text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {containers.map((container) => {
                const isEditing = editingId === container.id
                const totalValue = container.quantity * container.price
                return (
                  <tr key={container.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-900">{container.perfumeName}</td>
                    <td className="py-3 px-4 text-gray-900">{container.sizeML} ML</td>
                    <td className="py-3 px-4">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editQuantity}
                          onChange={(e) => setEditQuantity(e.target.value)}
                          className="w-24 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          autoFocus
                        />
                      ) : (
                        <span className="text-gray-900">{container.quantity} units</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-gray-900">${container.price.toFixed(2)}</td>
                    <td className="py-3 px-4 text-gray-900">${totalValue.toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => saveEdit(container.id)}
                              className="text-green-600 hover:text-green-700 transition-colors"
                              title="Save"
                            >
                              <Check className="w-5 h-5" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="text-gray-600 hover:text-gray-700 transition-colors"
                              title="Cancel"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEdit(container)}
                              className="text-blue-600 hover:text-blue-700 transition-colors"
                              title="Edit Quantity"
                            >
                              <Edit2 className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(container.id)}
                              className="text-red-600 hover:text-red-700 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
