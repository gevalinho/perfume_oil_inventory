import React, { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './components/AuthProvider'
import { LoginPage } from './components/LoginPage'
import { 
  LayoutDashboard, Package, Building2, ShoppingCart, ArrowRightLeft, 
  DollarSign, Beaker, ClipboardCheck, BarChart3, Settings, LogOut,
  Menu, X, AlertCircle
} from 'lucide-react'

// Import new components
import { Dashboard } from './components/inventory/Dashboard'
import { ProductsView } from './components/inventory/ProductsView'
import { LocationsView } from './components/inventory/LocationsView'
import { PurchasesView } from './components/inventory/PurchasesView'
import { TransfersView } from './components/inventory/TransfersView'
import { SalesView } from './components/inventory/SalesView'
import { DispensingView } from './components/inventory/DispensingView'
import { AuditView } from './components/inventory/AuditView'
import { ReportsView } from './components/inventory/ReportsView'
import { SettingsView } from './components/inventory/SettingsView'

const APP_VERSION = '6.0.0-custom'

type Tab = 
  | 'dashboard' 
  | 'products' 
  | 'locations' 
  | 'purchases' 
  | 'transfers' 
  | 'sales' 
  | 'dispensing'
  | 'audit'
  | 'reports'
  | 'settings'

function MainApp() {
  const { user, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'blue' },
    { id: 'products', label: 'Products', icon: Package, color: 'purple' },
    { id: 'locations', label: 'Locations', icon: Building2, color: 'green' },
    { id: 'purchases', label: 'Purchases', icon: ShoppingCart, color: 'blue' },
    { id: 'transfers', label: 'Transfers', icon: ArrowRightLeft, color: 'orange' },
    { id: 'sales', label: 'Sales', icon: DollarSign, color: 'green' },
    { id: 'dispensing', label: 'Dispensing', icon: Beaker, color: 'purple' },
    { id: 'audit', label: 'Audit', icon: ClipboardCheck, color: 'yellow' },
    { id: 'reports', label: 'Reports', icon: BarChart3, color: 'blue' },
    { id: 'settings', label: 'Settings', icon: Settings, color: 'gray' },
  ]

  const activeTabConfig = tabs.find(t => t.id === activeTab)
  const Icon = activeTabConfig?.icon || LayoutDashboard

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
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
            <nav className="p-4 space-y-1">
              {tabs.map((tab) => {
                const TabIcon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as Tab)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <TabIcon className="w-5 h-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Mobile Menu */}
          {menuOpen && (
            <div className="lg:hidden fixed inset-0 z-40 bg-gray-900 bg-opacity-50" onClick={() => setMenuOpen(false)}>
              <div className="fixed inset-y-0 left-0 w-64 bg-white" onClick={(e) => e.stopPropagation()}>
                <nav className="p-4 space-y-1 mt-16">
                  {tabs.map((tab) => {
                    const TabIcon = tab.icon
                    const isActive = activeTab === tab.id
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveTab(tab.id as Tab)
                          setMenuOpen(false)
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <TabIcon className="w-5 h-5" />
                        <span className="font-medium">{tab.label}</span>
                      </button>
                    )
                  })}
                </nav>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="flex-1 min-h-screen">
            {/* Page Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-${activeTabConfig?.color}-50`}>
                  <Icon className={`w-6 h-6 text-${activeTabConfig?.color}-600`} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{activeTabConfig?.label}</h2>
                  <p className="text-sm text-gray-500">
                    {activeTab === 'dashboard' && 'Overview of your inventory and operations'}
                    {activeTab === 'products' && 'Manage your product catalog'}
                    {activeTab === 'locations' && 'Manage warehouse, store, lab, and other locations'}
                    {activeTab === 'purchases' && 'Record and track product purchases'}
                    {activeTab === 'transfers' && 'Transfer stock between locations'}
                    {activeTab === 'sales' && 'Record and track sales transactions'}
                    {activeTab === 'dispensing' && 'Dispense bulk oils into containers'}
                    {activeTab === 'audit' && 'Conduct stock audits and track variances'}
                    {activeTab === 'reports' && 'View detailed reports and analytics'}
                    {activeTab === 'settings' && 'Configure system settings'}
                  </p>
                </div>
              </div>
            </div>

            {/* Page Content */}
            <div className="p-6">
              {activeTab === 'dashboard' && <Dashboard />}
              {activeTab === 'products' && <ProductsView />}
              {activeTab === 'locations' && <LocationsView />}
              {activeTab === 'purchases' && <PurchasesView />}
              {activeTab === 'transfers' && <TransfersView />}
              {activeTab === 'sales' && <SalesView />}
              {activeTab === 'dispensing' && <DispensingView />}
              {activeTab === 'audit' && <AuditView />}
              {activeTab === 'reports' && <ReportsView />}
              {activeTab === 'settings' && <SettingsView />}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    // Small delay to ensure everything is loaded
    const timer = setTimeout(() => {
      setIsReady(true)
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  if (!isReady) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Perfume Inventory System...</p>
        </div>
      </div>
    )
  }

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
    return <LoginPage />
  }

  return <MainApp />
}
