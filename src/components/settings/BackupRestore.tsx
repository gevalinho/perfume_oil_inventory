import React, { useState } from 'react'
import { Download, Upload, Database, AlertCircle, CheckCircle, HardDrive } from 'lucide-react'

export function BackupRestore() {
  const [backupStatus, setBackupStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [restoreStatus, setRestoreStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const handleBackup = () => {
    try {
      // Gather all inventory data from localStorage
      const data = {
        products: JSON.parse(localStorage.getItem('inventory_products') || '[]'),
        purchases: JSON.parse(localStorage.getItem('inventory_purchases') || '[]'),
        sales: JSON.parse(localStorage.getItem('inventory_sales') || '[]'),
        transfers: JSON.parse(localStorage.getItem('inventory_transfers') || '[]'),
        dispensing: JSON.parse(localStorage.getItem('inventory_dispensing') || '[]'),
        audits: JSON.parse(localStorage.getItem('inventory_audits') || '[]'),
        backupDate: new Date().toISOString(),
        version: '1.0'
      }

      // Convert to JSON
      const jsonString = JSON.stringify(data, null, 2)
      const blob = new Blob([jsonString], { type: 'application/json' })
      
      // Create download link
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `perfume-inventory-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      setBackupStatus('success')
      setMessage(`✅ Backup created successfully! Downloaded ${(jsonString.length / 1024).toFixed(2)} KB`)
      
      setTimeout(() => {
        setBackupStatus('idle')
        setMessage('')
      }, 5000)
    } catch (error) {
      setBackupStatus('error')
      setMessage(`❌ Backup failed: ${error}`)
      console.error('Backup error:', error)
    }
  }

  const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        const data = JSON.parse(content)

        // Validate backup structure
        if (!data.version || !data.backupDate) {
          throw new Error('Invalid backup file format')
        }

        // Confirm restoration
        const confirmRestore = window.confirm(
          `⚠️ WARNING: This will replace ALL current data!\n\n` +
          `Backup Date: ${new Date(data.backupDate).toLocaleString()}\n` +
          `Products: ${data.products?.length || 0}\n` +
          `Purchases: ${data.purchases?.length || 0}\n` +
          `Sales: ${data.sales?.length || 0}\n\n` +
          `Do you want to continue?`
        )

        if (!confirmRestore) {
          setMessage('❌ Restore cancelled')
          return
        }

        // Restore data to localStorage
        localStorage.setItem('inventory_products', JSON.stringify(data.products || []))
        localStorage.setItem('inventory_purchases', JSON.stringify(data.purchases || []))
        localStorage.setItem('inventory_sales', JSON.stringify(data.sales || []))
        localStorage.setItem('inventory_transfers', JSON.stringify(data.transfers || []))
        localStorage.setItem('inventory_dispensing', JSON.stringify(data.dispensing || []))
        localStorage.setItem('inventory_audits', JSON.stringify(data.audits || []))

        setRestoreStatus('success')
        setMessage(`✅ Data restored successfully from backup dated ${new Date(data.backupDate).toLocaleDateString()}`)

        // Trigger reload after 2 seconds
        setTimeout(() => {
          window.location.reload()
        }, 2000)

      } catch (error) {
        setRestoreStatus('error')
        setMessage(`❌ Restore failed: ${error}`)
        console.error('Restore error:', error)
      }
    }

    reader.readAsText(file)
    event.target.value = '' // Reset input
  }

  const getDataSize = () => {
    try {
      let totalSize = 0
      for (let key in localStorage) {
        if (key.startsWith('inventory_')) {
          totalSize += localStorage[key].length
        }
      }
      return (totalSize / 1024).toFixed(2) // Convert to KB
    } catch {
      return '0'
    }
  }

  const getDataStats = () => {
    try {
      return {
        products: JSON.parse(localStorage.getItem('inventory_products') || '[]').length,
        purchases: JSON.parse(localStorage.getItem('inventory_purchases') || '[]').length,
        sales: JSON.parse(localStorage.getItem('inventory_sales') || '[]').length,
        transfers: JSON.parse(localStorage.getItem('inventory_transfers') || '[]').length,
        audits: JSON.parse(localStorage.getItem('inventory_audits') || '[]').length
      }
    } catch {
      return { products: 0, purchases: 0, sales: 0, transfers: 0, audits: 0 }
    }
  }

  const stats = getDataStats()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Database className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Backup & Restore</h3>
            <p className="text-sm text-gray-600">Protect your inventory data</p>
          </div>
        </div>

        {/* Data Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.products}</p>
            <p className="text-xs text-gray-600">Products</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{stats.purchases}</p>
            <p className="text-xs text-gray-600">Purchases</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{stats.sales}</p>
            <p className="text-xs text-gray-600">Sales</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">{stats.transfers}</p>
            <p className="text-xs text-gray-600">Transfers</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-600">{getDataSize()} KB</p>
            <p className="text-xs text-gray-600">Total Size</p>
          </div>
        </div>
      </div>

      {/* Status Message */}
      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-3 ${
          backupStatus === 'success' || restoreStatus === 'success'
            ? 'bg-green-50 border border-green-200'
            : 'bg-red-50 border border-red-200'
        }`}>
          {backupStatus === 'success' || restoreStatus === 'success' ? (
            <CheckCircle className="w-5 h-5 text-green-600" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600" />
          )}
          <p className={`text-sm ${
            backupStatus === 'success' || restoreStatus === 'success'
              ? 'text-green-800'
              : 'text-red-800'
          }`}>
            {message}
          </p>
        </div>
      )}

      {/* Backup Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-100 rounded-lg">
            <Download className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">Create Backup</h4>
            <p className="text-sm text-gray-600 mb-4">
              Download a complete backup of all your inventory data including products, purchases, sales, transfers, and audits. 
              Store this file safely in case you need to restore your data.
            </p>
            <button
              onClick={handleBackup}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download Backup
            </button>
          </div>
        </div>
      </div>

      {/* Restore Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-orange-100 rounded-lg">
            <Upload className="w-6 h-6 text-orange-600" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">Restore from Backup</h4>
            <p className="text-sm text-gray-600 mb-4">
              Upload a previously downloaded backup file to restore your data. 
              <strong className="text-red-600"> WARNING: This will replace ALL current data!</strong>
            </p>
            <label className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors inline-flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              Upload Backup File
              <input
                type="file"
                accept=".json"
                onChange={handleRestore}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Best Practices */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-yellow-900 mb-2">Backup Best Practices</h4>
            <ul className="text-sm text-yellow-800 space-y-1">
              <li>✅ Create backups daily or weekly depending on activity</li>
              <li>✅ Store backups in multiple locations (cloud storage, external drive)</li>
              <li>✅ Test your backups periodically to ensure they work</li>
              <li>✅ Label backup files with dates for easy identification</li>
              <li>⚠️ Never delete old backups until you've confirmed new ones work</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
