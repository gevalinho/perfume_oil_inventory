import React from 'react'
import { Building2, Package, DollarSign } from 'lucide-react'

export function LocationsView() {
  const locations = [
    {
      id: '1',
      name: 'Warehouse',
      code: 'WH',
      description: 'Main storage facility',
      products: 380,
      value: 12500000,
      isActive: true
    },
    {
      id: '2',
      name: 'Store',
      code: 'ST',
      description: 'Retail location',
      products: 285,
      value: 2100000,
      isActive: true
    },
    {
      id: '3',
      name: 'Lab',
      code: 'LB',
      description: 'Production laboratory',
      products: 120,
      value: 850000,
      isActive: true
    },
    {
      id: '4',
      name: 'Lekki',
      code: 'LK',
      description: 'Lekki outlet',
      products: 95,
      value: 200000,
      isActive: true
    }
  ]

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {locations.map(location => (
          <div key={location.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                Active
              </span>
            </div>
            
            <h3 className="text-xl font-bold text-gray-900">{location.name}</h3>
            <p className="text-sm text-gray-500 mt-1">{location.description}</p>
            <p className="text-xs text-gray-400 mt-1">Code: {location.code}</p>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Products</span>
                </div>
                <span className="font-semibold text-gray-900">{location.products}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Value</span>
                </div>
                <span className="font-semibold text-gray-900">{formatCurrency(location.value)}</span>
              </div>
            </div>

            <button className="w-full mt-4 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
              View Inventory
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
