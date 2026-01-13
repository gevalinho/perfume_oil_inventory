import React, { useState } from 'react'
import { projectId, publicAnonKey } from '../../utils/supabase/info'
import { Database, HardDrive, Cloud, AlertTriangle, CheckCircle, RefreshCw, ArrowRight } from 'lucide-react'
import { toast } from 'sonner@2.0.3'

export function DatabaseMigration() {
  const [status, setStatus] = useState<'idle' | 'checking' | 'migrating' | 'completed' | 'error'>('idle')
  const [progress, setProgress] = useState<string>('')
  const [localStorageData, setLocalStorageData] = useState<any>(null)
  const [migrationResult, setMigrationResult] = useState<any>(null)

  // Check what data exists in localStorage
  const checkLocalStorageData = () => {
    setStatus('checking')
    setProgress('Scanning localStorage...')

    try {
      const data = {
        products: JSON.parse(localStorage.getItem('inventory_products') || '[]'),
        purchases: JSON.parse(localStorage.getItem('inventory_purchases') || '[]'),
        sales: JSON.parse(localStorage.getItem('inventory_sales') || '[]'),
        transfers: JSON.parse(localStorage.getItem('inventory_transfers') || '[]'),
        dispensing: JSON.parse(localStorage.getItem('inventory_dispensing') || '[]'),
        audits: JSON.parse(localStorage.getItem('inventory_audits') || '[]'),
        users: JSON.parse(localStorage.getItem('inventory_users') || '[]')
      }

      setLocalStorageData(data)
      setProgress('Scan complete!')
      setStatus('idle')

      const totalRecords = 
        data.products.length +
        data.purchases.length +
        data.sales.length +
        data.transfers.length +
        data.dispensing.length +
        data.audits.length +
        data.users.length

      if (totalRecords === 0) {
        toast.info('No data found in localStorage')
      } else {
        toast.success(`Found ${totalRecords} records ready to migrate`)
      }

    } catch (error) {
      console.error('Error checking localStorage:', error)
      setStatus('error')
      setProgress('Error reading localStorage')
      toast.error('Failed to read localStorage data')
    }
  }

  // Migrate data to database
  const migrateToDatabase = async () => {
    if (!localStorageData) {
      toast.error('Please check localStorage data first')
      return
    }

    setStatus('migrating')
    setProgress('Starting migration...')

    try {
      // Call migration API
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/migrate-from-localstorage`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(localStorageData)
        }
      )

      // Check if response is OK
      if (!response.ok) {
        const errorText = await response.text()
        console.error('Migration API error:', errorText)
        throw new Error(`Server returned ${response.status}: ${errorText}`)
      }

      // Parse JSON response
      let result
      try {
        const responseText = await response.text()
        console.log('Migration response:', responseText)
        result = JSON.parse(responseText)
      } catch (parseError) {
        console.error('JSON parse error:', parseError)
        throw new Error('Server returned invalid JSON response')
      }

      if (result.success) {
        setMigrationResult(result.migrated)
        setStatus('completed')
        setProgress('Migration completed successfully!')
        toast.success('All data migrated to database!')

        // Ask if user wants to clear localStorage
        if (confirm('Migration successful! Would you like to clear localStorage data? (The app will now use the database)')) {
          clearLocalStorage()
        }
      } else {
        setStatus('error')
        setProgress(`Migration failed: ${result.error}`)
        toast.error('Migration failed: ' + result.error)
      }

    } catch (error) {
      console.error('Migration error:', error)
      setStatus('error')
      setProgress(`Migration failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
      toast.error(`Failed to migrate data: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  // Clear localStorage after successful migration
  const clearLocalStorage = () => {
    const keys = [
      'inventory_products',
      'inventory_purchases',
      'inventory_sales',
      'inventory_transfers',
      'inventory_dispensing',
      'inventory_audits',
      'inventory_users'
    ]

    keys.forEach(key => localStorage.removeItem(key))
    
    // Mark migration as complete
    localStorage.setItem('database_migration_complete', 'true')
    
    toast.success('localStorage cleared! App now uses database.')
    
    // Reload the app
    setTimeout(() => {
      window.location.reload()
    }, 2000)
  }

  const getMigrationStatus = () => {
    return localStorage.getItem('database_migration_complete') === 'true'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg">
          <Database className="w-8 h-8 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Database Migration</h2>
          <p className="text-gray-600">Migrate from localStorage to PostgreSQL database</p>
        </div>
      </div>

      {/* Migration Status Banner */}
      {getMigrationStatus() && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
          <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-green-900">Migration Completed</h3>
            <p className="text-sm text-green-700">
              Your data has been successfully migrated to the PostgreSQL database. The system is now using the database for all operations.
            </p>
          </div>
        </div>
      )}

      {/* Benefits of Migration */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-3">Why Migrate to Database?</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <Cloud className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-blue-900">Real-time Multi-user Sync</p>
              <p className="text-sm text-blue-700">Multiple staff can access simultaneously with live updates</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <HardDrive className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-blue-900">Reliable Data Storage</p>
              <p className="text-sm text-blue-700">Data persists across devices and browsers</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-blue-900">Better Performance</p>
              <p className="text-sm text-blue-700">Faster queries and advanced reporting</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-blue-900">Data Integrity</p>
              <p className="text-sm text-blue-700">ACID compliance and transaction safety</p>
            </div>
          </div>
        </div>
      </div>

      {/* localStorage Data Summary */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Current localStorage Data</h3>
          <button
            onClick={checkLocalStorageData}
            disabled={status === 'checking' || status === 'migrating'}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {status === 'checking' ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                Scan Data
              </>
            )}
          </button>
        </div>

        {localStorageData && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{localStorageData.products.length}</div>
              <div className="text-sm text-gray-600">Products</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{localStorageData.purchases.length}</div>
              <div className="text-sm text-gray-600">Purchases</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{localStorageData.sales.length}</div>
              <div className="text-sm text-gray-600">Sales</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{localStorageData.transfers.length}</div>
              <div className="text-sm text-gray-600">Transfers</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{localStorageData.dispensing.length}</div>
              <div className="text-sm text-gray-600">Dispensing</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{localStorageData.audits.length}</div>
              <div className="text-sm text-gray-600">Audits</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{localStorageData.users.length}</div>
              <div className="text-sm text-gray-600">Users</div>
            </div>
            <div className="text-center p-4 bg-blue-600 rounded-lg text-white">
              <div className="text-2xl font-bold">
                {localStorageData.products.length +
                  localStorageData.purchases.length +
                  localStorageData.sales.length +
                  localStorageData.transfers.length +
                  localStorageData.dispensing.length +
                  localStorageData.audits.length +
                  localStorageData.users.length}
              </div>
              <div className="text-sm">Total Records</div>
            </div>
          </div>
        )}

        {!localStorageData && (
          <div className="text-center py-8 text-gray-500">
            <HardDrive className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Click "Scan Data" to check your localStorage</p>
          </div>
        )}
      </div>

      {/* Migration Progress */}
      {progress && (
        <div className={`p-4 rounded-lg border flex items-center gap-3 ${
          status === 'completed' ? 'bg-green-50 border-green-200' :
          status === 'error' ? 'bg-red-50 border-red-200' :
          status === 'migrating' ? 'bg-blue-50 border-blue-200' :
          'bg-gray-50 border-gray-200'
        }`}>
          {status === 'migrating' && <RefreshCw className="w-5 h-5 text-blue-600 animate-spin flex-shrink-0" />}
          {status === 'completed' && <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />}
          {status === 'error' && <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />}
          <p className={`font-medium ${
            status === 'completed' ? 'text-green-900' :
            status === 'error' ? 'text-red-900' :
            status === 'migrating' ? 'text-blue-900' :
            'text-gray-900'
          }`}>{progress}</p>
        </div>
      )}

      {/* Migration Result */}
      {migrationResult && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="font-semibold text-green-900 mb-4">Migration Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-white rounded">
              <div className="text-xl font-bold text-green-600">{migrationResult.products}</div>
              <div className="text-xs text-gray-600">Products Migrated</div>
            </div>
            <div className="text-center p-3 bg-white rounded">
              <div className="text-xl font-bold text-green-600">{migrationResult.purchases}</div>
              <div className="text-xs text-gray-600">Purchases Migrated</div>
            </div>
            <div className="text-center p-3 bg-white rounded">
              <div className="text-xl font-bold text-green-600">{migrationResult.sales}</div>
              <div className="text-xs text-gray-600">Sales Migrated</div>
            </div>
            <div className="text-center p-3 bg-white rounded">
              <div className="text-xl font-bold text-green-600">{migrationResult.transfers}</div>
              <div className="text-xs text-gray-600">Transfers Migrated</div>
            </div>
          </div>
          {migrationResult.errors && migrationResult.errors.length > 0 && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-sm font-medium text-yellow-900">
                ⚠️ {migrationResult.errors.length} errors occurred during migration
              </p>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          onClick={migrateToDatabase}
          disabled={!localStorageData || status === 'migrating' || status === 'completed'}
          className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {status === 'migrating' ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              Migrating...
            </>
          ) : (
            <>
              <ArrowRight className="w-5 h-5" />
              Migrate to Database
            </>
          )}
        </button>

        {getMigrationStatus() && (
          <button
            onClick={() => {
              if (confirm('This will clear all localStorage data. The app is already using the database. Continue?')) {
                clearLocalStorage()
              }
            }}
            className="px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700"
          >
            Clear localStorage
          </button>
        )}
      </div>

      {/* Warning */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-yellow-800">
          <p className="font-medium mb-1">Important Notes:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Migration is safe - your localStorage data will not be deleted unless you choose to clear it</li>
            <li>The app will automatically switch to database mode after migration</li>
            <li>You can run the migration multiple times if needed</li>
            <li>Make sure you have a backup before migrating (use Backup & Restore feature)</li>
          </ul>
        </div>
      </div>
    </div>
  )
}