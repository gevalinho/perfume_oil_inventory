import React, { useState, useEffect } from 'react'
import { 
  Package, TrendingUp, TrendingDown, AlertCircle, 
  DollarSign, ArrowRightLeft, Building2, Activity
} from 'lucide-react'
import { getDashboardStats, getRecentActivity, getStockAlerts, DashboardStats, StockAlert, Activity as ActivityType } from '../../utils/api/inventory'

interface Stats {
  totalProducts: number
  totalValue: number
  lowStockCount: number
  outOfStockCount: number
  todaySales: number
  todaySalesValue: number
  pendingTransfers: number
  locations: {
    [key: string]: {
      products: number
      value: number
    }
  }
}

interface RecentActivity {
  id: string
  type: 'purchase' | 'transfer' | 'sale' | 'dispensing'
  description: string
  timestamp: string
  user: string
}

interface StockAlert {
  id: string
  productName: string
  location: string
  currentStock: number
  reorderLevel: number
  status: 'low' | 'out'
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalValue: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    todaySales: 0,
    todaySalesValue: 0,
    pendingTransfers: 0,
    locations: {}
  })
  
  const [recentActivity, setRecentActivity] = useState<ActivityType[]>([])
  const [stockAlerts, setStockAlerts] = useState<StockAlert[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch real data from API
      const [statsResult, activityResult, alertsResult] = await Promise.all([
        getDashboardStats(),
        getRecentActivity(20),
        getStockAlerts()
      ])

      if (statsResult.success && statsResult.data) {
        setStats(statsResult.data)
      }

      if (activityResult.success && activityResult.data) {
        setRecentActivity(activityResult.data)
      }

      if (alertsResult.success && alertsResult.data) {
        setStockAlerts(alertsResult.data)
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date()
    const time = new Date(timestamp)
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60))

    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return `${Math.floor(diffInMinutes / 1440)}d ago`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Key Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Products</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalProducts}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Package className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Value</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{formatCurrency(stats.totalValue)}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <DollarSign className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Today's Sales</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.todaySales}</p>
              <p className="text-sm text-green-600 mt-1">{formatCurrency(stats.todaySalesValue)}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Stock Alerts</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.lowStockCount + stats.outOfStockCount}</p>
              <p className="text-sm text-red-600 mt-1">{stats.outOfStockCount} out of stock</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Stock by Location */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Stock by Location</h3>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(stats.locations).map(([location, data]) => (
              <div key={location} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                <h4 className="font-semibold text-gray-900">{location}</h4>
                <div className="mt-3 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Products:</span>
                    <span className="font-medium text-gray-900">{data.products}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Value:</span>
                    <span className="font-medium text-gray-900">{formatCurrency(data.value)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock Alerts */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <h3 className="text-lg font-semibold text-gray-900">Stock Alerts</h3>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {stockAlerts.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No stock alerts
              </div>
            ) : (
              stockAlerts.map((alert) => (
                <div key={alert.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">{alert.productName}</p>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          alert.status === 'out'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {alert.status === 'out' ? 'Out of Stock' : 'Low Stock'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{alert.location}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        Current: {alert.currentStock}KG • Reorder at: {alert.reorderLevel}KG
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg mt-0.5 ${
                    activity.type === 'sale' ? 'bg-green-50' :
                    activity.type === 'transfer' ? 'bg-orange-50' :
                    activity.type === 'purchase' ? 'bg-blue-50' :
                    'bg-purple-50'
                  }`}>
                    {activity.type === 'sale' && <DollarSign className="w-4 h-4 text-green-600" />}
                    {activity.type === 'transfer' && <ArrowRightLeft className="w-4 h-4 text-orange-600" />}
                    {activity.type === 'purchase' && <Package className="w-4 h-4 text-blue-600" />}
                    {activity.type === 'dispensing' && <Activity className="w-4 h-4 text-purple-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{activity.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xs text-gray-500">{activity.user}</p>
                      <span className="text-xs text-gray-400">•</span>
                      <p className="text-xs text-gray-500">{formatTimeAgo(activity.timestamp)}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}