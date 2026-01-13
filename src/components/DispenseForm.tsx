import React, { useState, useEffect } from 'react'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import { Droplets, AlertCircle } from 'lucide-react'

interface BulkItem {
  id: string
  name: string
  quantityKg: number
  originalQuantityKg: number
  pricePerKg: number
  supplier: string
  batchNumber: string
}

interface DispenseFormProps {
  onDispenseComplete: () => void
}

export function DispenseForm({ onDispenseComplete }: DispenseFormProps) {
  const [bulkItems, setBulkItems] = useState<BulkItem[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    bulkId: '',
    perfumeName: '',
    sizeML: '',
    numberOfContainers: '',
    pricePerContainer: ''
  })
  const [calculatedNeeded, setCalculatedNeeded] = useState<number>(0)

  useEffect(() => {
    fetchBulkItems()
  }, [])

  useEffect(() => {
    if (formData.sizeML && formData.numberOfContainers) {
      const needed = (parseFloat(formData.sizeML) * parseInt(formData.numberOfContainers)) / 1000
      setCalculatedNeeded(needed)
    } else {
      setCalculatedNeeded(0)
    }
  }, [formData.sizeML, formData.numberOfContainers])

  const fetchBulkItems = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/bulk-inventory`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const result = await response.json()
      if (result.success) {
        setBulkItems(result.data.filter((item: BulkItem) => item.quantityKg > 0))
      } else {
        console.error('Error fetching bulk items:', result.error)
      }
    } catch (error) {
      console.error('Error fetching bulk items:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/dispense`,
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
        alert('Successfully dispensed to containers!')
        setFormData({
          bulkId: '',
          perfumeName: '',
          sizeML: '',
          numberOfContainers: '',
          pricePerContainer: ''
        })
        fetchBulkItems()
        onDispenseComplete()
      } else {
        alert('Error dispensing: ' + result.error)
      }
    } catch (error) {
      console.error('Error dispensing:', error)
      alert('Error dispensing to containers')
    } finally {
      setSubmitting(false)
    }
  }

  const selectedBulk = bulkItems.find(item => item.id === formData.bulkId)
  const hasEnough = selectedBulk ? selectedBulk.quantityKg >= calculatedNeeded : false

  if (loading) {
    return <div className="text-center py-8 text-gray-600">Loading...</div>
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-gray-900">Dispense to Containers</h2>
        <p className="text-gray-600 mt-1">Fill containers from bulk inventory</p>
      </div>

      {bulkItems.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No bulk inventory available</p>
          <p className="text-gray-500 mt-1">Add bulk inventory first before dispensing</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="max-w-2xl">
          <div className="space-y-6">
            <div>
              <label className="block text-gray-700 mb-2">Select Bulk Item</label>
              <select
                required
                value={formData.bulkId}
                onChange={(e) => setFormData({ ...formData, bulkId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose a bulk item...</option>
                {bulkItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {item.quantityKg.toFixed(2)} KG available (Batch: {item.batchNumber})
                  </option>
                ))}
              </select>
              {selectedBulk && (
                <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-blue-700">Available:</span>
                      <span className="text-blue-900 ml-2">{selectedBulk.quantityKg.toFixed(2)} KG</span>
                    </div>
                    <div>
                      <span className="text-blue-700">Supplier:</span>
                      <span className="text-blue-900 ml-2">{selectedBulk.supplier}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Perfume Name for Container</label>
              <input
                type="text"
                required
                value={formData.perfumeName}
                onChange={(e) => setFormData({ ...formData, perfumeName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Rose Elegance"
              />
              <p className="text-gray-500 mt-1 text-sm">This will be the product name for customers</p>
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Container Size (ML)</label>
              <select
                required
                value={formData.sizeML}
                onChange={(e) => setFormData({ ...formData, sizeML: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose size...</option>
                <option value="100">100 ML</option>
                <option value="250">250 ML</option>
                <option value="500">500 ML</option>
                <option value="1000">1000 ML (1 KG)</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Number of Containers</label>
              <input
                type="number"
                min="1"
                required
                value={formData.numberOfContainers}
                onChange={(e) => setFormData({ ...formData, numberOfContainers: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., 10"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Price per Container</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.pricePerContainer}
                onChange={(e) => setFormData({ ...formData, pricePerContainer: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., 25.00"
              />
            </div>

            {calculatedNeeded > 0 && (
              <div className={`p-4 rounded-lg border ${
                hasEnough 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <Droplets className={`w-5 h-5 ${hasEnough ? 'text-green-600' : 'text-red-600'}`} />
                  <span className={hasEnough ? 'text-green-700' : 'text-red-700'}>
                    Amount Required
                  </span>
                </div>
                <div className="text-sm space-y-1">
                  <div className={hasEnough ? 'text-green-900' : 'text-red-900'}>
                    Will use: {calculatedNeeded.toFixed(3)} KG from bulk
                  </div>
                  {selectedBulk && (
                    <div className={hasEnough ? 'text-green-900' : 'text-red-900'}>
                      Remaining after: {(selectedBulk.quantityKg - calculatedNeeded).toFixed(3)} KG
                    </div>
                  )}
                  {!hasEnough && (
                    <div className="text-red-700 mt-2">
                      ⚠️ Insufficient bulk quantity available
                    </div>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !hasEnough}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {submitting ? 'Dispensing...' : 'Dispense to Containers'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
