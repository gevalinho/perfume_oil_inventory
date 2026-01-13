import React, { useState, useEffect } from 'react'
import { Search, Plus, Filter, Edit, Trash2, Package } from 'lucide-react'
import { ProductsImport } from './ProductsImport'
import { Pagination } from '../common/Pagination'
import { usePagination } from '../../hooks/usePagination'
import { projectId, publicAnonKey } from '../../utils/supabase/info'
import { toast } from 'sonner@2.0.3'

export function ProductsView() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Load products from database API
  useEffect(() => {
    loadProducts()
  }, [])

  // Listen for storage changes (e.g., when CSV is imported)
  useEffect(() => {
    const handleStorageChange = (e?: any) => {
      console.log('🔄 ProductsView: Reloading products after import')
      loadProducts()
    }
    
    // Listen for both storage event and custom event
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('productsImported', handleStorageChange)
    
    // Also listen for the custom storage event
    const handleCustomStorage = (e: any) => {
      if (e.detail === 'products') {
        console.log('🔄 ProductsView: Custom storage event received')
        loadProducts()
      }
    }
    window.addEventListener('storage', handleCustomStorage as EventListener)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('productsImported', handleStorageChange)
      window.removeEventListener('storage', handleCustomStorage as EventListener)
    }
  }, [])

  const loadProducts = async () => {
    try {
      setLoading(true)
      
      // Try to load from database API first
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/products`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      )

      if (response.ok) {
        const result = await response.json()
        if (result.success && result.data) {
          console.log('✅ Loaded products from database:', result.data.length)
          setProducts(result.data)
          setLoading(false)
          return
        }
      }

      // Fallback to localStorage if database is empty
      console.log('⚠️ Database empty, falling back to localStorage')
      const stored = localStorage.getItem('inventory_products')
      if (stored) {
        const data = JSON.parse(stored)
        setProducts(data)
        
        // If we have localStorage data, show migration hint
        if (data.length > 0) {
          toast.info('Products loaded from localStorage. Run Database Migration to sync to database.', {
            duration: 5000
          })
        }
      } else {
        setProducts([])
      }
    } catch (error) {
      console.error('Error loading products:', error)
      
      // Fallback to localStorage on error
      try {
        const stored = localStorage.getItem('inventory_products')
        if (stored) {
          const data = JSON.parse(stored)
          setProducts(data)
        } else {
          setProducts([])
        }
      } catch (localError) {
        console.error('Error loading from localStorage:', localError)
        setProducts([])
      }
    } finally {
      setLoading(false)
    }
  }

  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'niche', name: 'Niche Perfumes' },
    { id: 'designer', name: 'Designer Perfumes' },
    { id: 'diffuser', name: 'Diffusers & Candles' },
    { id: 'bottles', name: 'Bottles & Packaging' },
    { id: 'accessories', name: 'Accessories' },
    { id: 'raw', name: 'Raw Materials' },
  ]

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || 
      (product.categoryName || product.category || '').toLowerCase().includes(selectedCategory.toLowerCase())
    return matchesSearch && matchesCategory
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getStockStatus = (totalStock: number, reorderLevel: number = 0) => {
    if (totalStock === 0) return 'Out of Stock'
    if (totalStock <= reorderLevel) return 'Low in Stock'
    if (totalStock > reorderLevel * 3) return 'High in Stock'
    return 'In Stock'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'High in Stock': return 'bg-green-100 text-green-700'
      case 'In Stock': return 'bg-blue-100 text-blue-700'
      case 'Low in Stock': return 'bg-yellow-100 text-yellow-700'
      case 'Out of Stock': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  // Setup pagination
  const pagination = usePagination({ items: filteredProducts, initialItemsPerPage: 25 })

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 w-full sm:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex gap-3 flex-wrap">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>

          <ProductsImport />

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Add Product</span>
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Total Products</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{products.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Total Value</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {formatCurrency(products.reduce((sum, p) => sum + (p.totalValue || 0), 0))}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">In Stock</p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {products.filter(p => (p.totalStock || 0) > 0).length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Out of Stock</p>
          <p className="text-2xl font-bold text-red-600 mt-1">
            {products.filter(p => (p.totalStock || 0) === 0).length}
          </p>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Stock
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                  Warehouse
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                  Store
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden xl:table-cell">
                  Lab
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  WAC
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Value
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pagination.paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-12 text-center text-gray-500">
                    No products found
                  </td>
                </tr>
              ) : (
                pagination.paginatedItems.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{product.name}</p>
                        {product.gender && <p className="text-sm text-gray-500">{product.gender}</p>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {product.categoryName || product.category || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">
                        {(product.totalStock || 0).toLocaleString()} {product.unit}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 hidden lg:table-cell">
                      {(product.locations?.warehouse || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 hidden lg:table-cell">
                      {(product.locations?.store || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 hidden xl:table-cell">
                      {(product.locations?.lab || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatCurrency(product.wac || 0)}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {formatCurrency(product.totalValue || product.value || 0)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(getStockStatus(product.totalStock || 0, product.reorderLevel || 0))}`}>
                        {getStockStatus(product.totalStock || 0, product.reorderLevel || 0)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        itemsPerPage={pagination.itemsPerPage}
        onPageChange={pagination.handlePageChange}
        onItemsPerPageChange={pagination.handleItemsPerPageChange}
      />

      {/* Add Product Modal would go here */}
      {showAddModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900">Add New Product</h3>
            </div>
            <div className="p-6">
              <p className="text-gray-600">Product form will be implemented here...</p>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Save Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}