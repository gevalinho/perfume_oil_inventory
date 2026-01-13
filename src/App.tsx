import React, { useState, useEffect } from 'react'
import { Dashboard } from './components/inventory/Dashboard'
import { ProductsView } from './components/inventory/ProductsView'
import { PurchasesView } from './components/inventory/PurchasesView'
import { TransfersView } from './components/inventory/TransfersView'
import { SalesView } from './components/inventory/SalesView'
import { DispensingView } from './components/inventory/DispensingView'
import { AuditView } from './components/inventory/AuditView'
import { ReportsView } from './components/inventory/ReportsView'
import { BackupRestore } from './components/settings/BackupRestore'
import { DatabaseMigration } from './components/settings/DatabaseMigration'
import { LowStockAlerts } from './components/alerts/LowStockAlerts'
import { BarcodeScanner } from './components/tools/BarcodeScanner'
import { RoleManagement } from './components/settings/RoleManagement'
import { UserEnrollment } from './components/settings/UserEnrollment'
import { ZohoIntegration } from './components/integrations/ZohoIntegration'
import { GroupedNavigation, type Tab } from './components/navigation/GroupedNavigation'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { usePermissions } from './hooks/usePermissions'
import { Login } from './components/Login'
import { Toaster, toast } from 'sonner@2.0.3'
import { initializeRealtimeSubscriptions, stopRealtimeSubscriptions } from './utils/realtime/subscriptions'
import {
  LayoutDashboard,
  Package,
  Menu,
  X,
  LogOut,
  Wifi,
  WifiOff
} from 'lucide-react'

const APP_VERSION = '7.0.0-zoho-integration'

function MainApp() {
  const { user, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const [syncStatus, setSyncStatus] = useState<'online' | 'offline'>('online')

  // Initialize real-time sync on mount
  useEffect(() => {
    console.log('🚀 Starting real-time multi-user sync...')
    initializeRealtimeSubscriptions()
    
    // Show sync started notification
    toast.success('Multi-user sync enabled! 🔄', {
      description: 'All inventory data syncing across locations',
      duration: 3000
    })

    // Cleanup on unmount
    return () => {
      console.log('⏹️ Stopping real-time sync...')
      stopRealtimeSubscriptions()
    }
  }, [])

  // Listen for sync events to update status
  useEffect(() => {
    const handleDataSync = (e: CustomEvent) => {
      console.log(`✅ Synced ${e.detail.collection}: ${e.detail.data.length} items`)
      setSyncStatus('online')
    }

    const handleSyncError = () => {
      setSyncStatus('offline')
    }

    window.addEventListener('dataSync', handleDataSync as EventListener)
    window.addEventListener('syncError', handleSyncError as EventListener)

    return () => {
      window.removeEventListener('dataSync', handleDataSync as EventListener)
      window.removeEventListener('syncError', handleSyncError as EventListener)
    }
  }, [])

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  // Get page title and description for active tab
  const getPageInfo = () => {
    const pageInfo: { [key in Tab]: { title: string; description: string } } = {
      dashboard: { title: 'Dashboard', description: 'Overview of your inventory and operations' },
      products: { title: 'Products', description: 'Manage your product catalog and import from CSV' },
      purchases: { title: 'Purchases', description: 'Record and track product purchases' },
      transfers: { title: 'Transfers', description: 'Transfer stock between locations' },
      sales: { title: 'Sales', description: 'Record and track sales transactions' },
      dispensing: { title: 'Dispensing', description: 'Dispense bulk oils into containers' },
      audit: { title: 'Audit', description: 'Stock adjustments, audits, and variance tracking' },
      reports: { title: 'Reports', description: 'View reports, analytics, and export data' },
      backup_restore: { title: 'Backup & Restore', description: 'Backup and restore your inventory data' },
      database_migration: { title: 'Database Migration', description: 'Migrate from localStorage to PostgreSQL' },
      low_stock_alerts: { title: 'Low Stock Alerts', description: 'Manage low stock alerts and notifications' },
      barcode_scanner: { title: 'Barcode Scanner', description: 'Scan barcodes for quick inventory management' },
      role_management: { title: 'Role Management', description: 'Manage user roles and permissions' },
      user_enrollment: { title: 'User Enrollment', description: 'Enroll new users and manage access' },
      zoho_integration: { title: 'Zoho Books', description: 'Integrate with Zoho Books for seamless sync' }
    }
    return pageInfo[activeTab]
  }

  const pageInfo = getPageInfo()

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" richColors />
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Title */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-gray-900">Perfume Inventory</h1>
                  <p className="text-xs text-gray-500">v{APP_VERSION}</p>
                </div>
              </div>
            </div>

            {/* User Info */}
            <div className="flex items-center gap-4">
              {/* Sync Status Indicator */}
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${ 
                syncStatus === 'online'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}>
                {syncStatus === 'online' ? (
                  <>
                    <Wifi className="w-3 h-3" />
                    <span className="hidden sm:inline">Live Sync</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3 h-3" />
                    <span className="hidden sm:inline">Offline</span>
                  </>
                )}
              </div>

              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900">{user?.name || 'User'}</p>
                <p className="text-xs text-gray-500">{user?.role || 'Admin'}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-gray-900"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto">
        <div className="flex">
          {/* Sidebar - Desktop */}
          <div className="hidden lg:block w-64 min-h-screen bg-white border-r border-gray-200">
            <GroupedNavigation 
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          </div>

          {/* Mobile Menu */}
          {menuOpen && (
            <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMenuOpen(false)}>
              <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
                <div className="mt-16">
                  <GroupedNavigation 
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    onClose={() => setMenuOpen(false)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="flex-1 min-h-screen">
            {/* Page Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{pageInfo.title}</h2>
                <p className="text-sm text-gray-600 mt-1">{pageInfo.description}</p>
              </div>
            </div>

            {/* Page Content */}
            <div className="p-6">
              {activeTab === 'dashboard' && <Dashboard />}
              {activeTab === 'products' && <ProductsView />}
              {activeTab === 'purchases' && <PurchasesView />}
              {activeTab === 'transfers' && <TransfersView />}
              {activeTab === 'sales' && <SalesView />}
              {activeTab === 'dispensing' && <DispensingView />}
              {activeTab === 'audit' && <AuditView />}
              {activeTab === 'reports' && <ReportsView />}
              {activeTab === 'backup_restore' && <BackupRestore />}
              {activeTab === 'database_migration' && <DatabaseMigration />}
              {activeTab === 'low_stock_alerts' && <LowStockAlerts />}
              {activeTab === 'barcode_scanner' && <BarcodeScanner />}
              {activeTab === 'role_management' && <RoleManagement />}
              {activeTab === 'user_enrollment' && <UserEnrollment />}
              {activeTab === 'zoho_integration' && <ZohoIntegration />}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>(() => {
    // Get page from localStorage or URL hash
    const hash = window.location.hash.substring(1)
    if (hash) return hash
    return localStorage.getItem('currentPage') || 'inventory'
  })
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    // Check localStorage for authentication
    return localStorage.getItem('isAuthenticated') === 'true'
  })

  // Update page in localStorage and URL when it changes
  useEffect(() => {
    localStorage.setItem('currentPage', currentPage)
    window.location.hash = currentPage
  }, [currentPage])

  // Update localStorage when auth changes
  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem('isAuthenticated', 'true')
    } else {
      localStorage.removeItem('isAuthenticated')
    }
  }, [isAuthenticated])

  // Show Diagnostics page if URL has #diagnostics
  useEffect(() => {
    if (window.location.hash === '#diagnostics') {
      setCurrentPage('diagnostics')
    }
  }, [])

  return (
    <AuthProvider>
      <AuthWrapper />
    </AuthProvider>
  )
}

function AuthWrapper() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Authenticating...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Login />
  }

  return <MainApp />
}