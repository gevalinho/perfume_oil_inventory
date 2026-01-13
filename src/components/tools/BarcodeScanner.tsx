import React, { useState, useRef } from 'react'
import { Camera, QrCode, Search, CheckCircle, XCircle, Scan } from 'lucide-react'

interface Product {
  id: string
  name: string
  sku?: string
  barcode?: string
  unit: string
  totalStock: number
  wac: number
}

export function BarcodeScanner() {
  const [scanMode, setScMode] = useState<'manual' | 'camera'>('manual')
  const [barcodeInput, setBarcodeInput] = useState('')
  const [foundProduct, setFoundProduct] = useState<Product | null>(null)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleScan = () => {
    if (!barcodeInput.trim()) {
      setError('Please enter a barcode')
      return
    }

    try {
      const stored = localStorage.getItem('inventory_products')
      if (!stored) {
        setError('No products found in inventory')
        return
      }

      const products: Product[] = JSON.parse(stored)
      
      // Search by barcode, SKU, or product name
      const product = products.find(p => 
        p.barcode === barcodeInput || 
        p.sku === barcodeInput ||
        p.name.toLowerCase().includes(barcodeInput.toLowerCase())
      )

      if (product) {
        setFoundProduct(product)
        setError('')
      } else {
        setFoundProduct(null)
        setError(`No product found with barcode/SKU: ${barcodeInput}`)
      }
    } catch (err) {
      setError('Error searching products')
      console.error(err)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleScan()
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
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-purple-100 rounded-lg">
            <QrCode className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Barcode Scanner</h3>
            <p className="text-sm text-gray-600">Quick product lookup by barcode or SKU</p>
          </div>
        </div>
      </div>

      {/* Scanner Interface */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="space-y-4">
          {/* Mode Selection */}
          <div className="flex gap-3">
            <button
              onClick={() => setScMode('manual')}
              className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors flex items-center justify-center gap-2 ${
                scanMode === 'manual'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <Search className="w-5 h-5" />
              Manual Entry
            </button>
            <button
              onClick={() => setScMode('camera')}
              className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors flex items-center justify-center gap-2 ${
                scanMode === 'camera'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              disabled
              title="Camera scanning coming soon"
            >
              <Camera className="w-5 h-5" />
              Camera Scan (Coming Soon)
            </button>
          </div>

          {/* Manual Entry */}
          {scanMode === 'manual' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter Barcode, SKU, or Product Name
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Scan className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      ref={inputRef}
                      type="text"
                      value={barcodeInput}
                      onChange={(e) => {
                        setBarcodeInput(e.target.value)
                        setError('')
                        setFoundProduct(null)
                      }}
                      onKeyPress={handleKeyPress}
                      placeholder="Scan or type barcode/SKU..."
                      className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg font-mono"
                      autoFocus
                    />
                  </div>
                  <button
                    onClick={handleScan}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <Search className="w-5 h-5" />
                    Search
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  💡 Tip: Use a USB barcode scanner for fastest input, or type manually
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              {/* Found Product */}
              {foundProduct && (
                <div className="p-6 bg-green-50 border-2 border-green-200 rounded-lg">
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                    <h4 className="font-semibold text-green-900">Product Found!</h4>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-2xl font-bold text-gray-900 mb-1">{foundProduct.name}</p>
                      {foundProduct.sku && (
                        <p className="text-sm text-gray-600">SKU: {foundProduct.sku}</p>
                      )}
                      {foundProduct.barcode && (
                        <p className="text-sm text-gray-600">Barcode: {foundProduct.barcode}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div className="p-3 bg-white rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Current Stock</p>
                        <p className="text-xl font-bold text-blue-600">
                          {foundProduct.totalStock} {foundProduct.unit}
                        </p>
                      </div>
                      <div className="p-3 bg-white rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Unit Price (WAC)</p>
                        <p className="text-xl font-bold text-purple-600">
                          {formatCurrency(foundProduct.wac)}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => {
                          setBarcodeInput('')
                          setFoundProduct(null)
                          inputRef.current?.focus()
                        }}
                        className="flex-1 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                      >
                        Scan Another
                      </button>
                      <button
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Camera Mode (Coming Soon) */}
          {scanMode === 'camera' && (
            <div className="p-12 text-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h4 className="font-semibold text-gray-900 mb-2">Camera Scanning Coming Soon</h4>
              <p className="text-sm text-gray-600">
                We're working on camera-based barcode scanning for mobile devices.
                For now, use Manual Entry with a USB barcode scanner.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Help Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <QrCode className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-blue-900 mb-2">How to Use</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>📱 <strong>USB Scanner:</strong> Connect a USB barcode scanner and scan products directly</li>
              <li>⌨️ <strong>Manual Entry:</strong> Type the barcode, SKU, or product name</li>
              <li>🔍 <strong>Quick Lookup:</strong> Instantly see stock levels and pricing</li>
              <li>💡 <strong>Tip:</strong> Add barcodes to products in the Products tab for easier scanning</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
