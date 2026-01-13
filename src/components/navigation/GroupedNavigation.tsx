import React, { useState } from 'react'
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  ArrowLeftRight,
  Store,
  Droplet,
  ClipboardCheck,
  BarChart3,
  Settings,
  AlertTriangle,
  QrCode,
  Database,
  UserPlus,
  Zap,
  ChevronDown,
  ChevronRight,
  Box,
  Wrench,
  Plug
} from 'lucide-react'

export type Tab = 
  | 'dashboard' 
  | 'products' 
  | 'purchases' 
  | 'transfers' 
  | 'sales' 
  | 'dispensing'
  | 'audit'
  | 'reports'
  | 'backup_restore'
  | 'low_stock_alerts'
  | 'barcode_scanner'
  | 'role_management'
  | 'user_enrollment'
  | 'zoho_integration'
  | 'database_migration'

interface NavigationItem {
  id: Tab
  label: string
  icon: any
}

interface NavigationGroup {
  id: string
  label: string
  icon: any
  items: NavigationItem[]
  defaultOpen?: boolean
}

const navigationGroups: NavigationGroup[] = [
  {
    id: 'main',
    label: 'Main',
    icon: LayoutDashboard,
    defaultOpen: true,
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }
    ]
  },
  {
    id: 'inventory',
    label: 'Inventory',
    icon: Box,
    defaultOpen: true,
    items: [
      { id: 'products', label: 'Products', icon: Package },
      { id: 'purchases', label: 'Purchases', icon: ShoppingCart },
      { id: 'sales', label: 'Sales', icon: Store },
      { id: 'transfers', label: 'Transfers', icon: ArrowLeftRight },
      { id: 'dispensing', label: 'Dispensing', icon: Droplet }
    ]
  },
  {
    id: 'management',
    label: 'Management',
    icon: ClipboardCheck,
    defaultOpen: false,
    items: [
      { id: 'audit', label: 'Audit', icon: ClipboardCheck },
      { id: 'reports', label: 'Reports', icon: BarChart3 }
    ]
  },
  {
    id: 'tools',
    label: 'Tools',
    icon: Wrench,
    defaultOpen: false,
    items: [
      { id: 'barcode_scanner', label: 'Barcode Scanner', icon: QrCode },
      { id: 'low_stock_alerts', label: 'Low Stock Alerts', icon: AlertTriangle }
    ]
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    defaultOpen: false,
    items: [
      { id: 'backup_restore', label: 'Backup & Restore', icon: Database },
      { id: 'database_migration', label: 'Database Migration', icon: Database },
      { id: 'role_management', label: 'Role Management', icon: Settings },
      { id: 'user_enrollment', label: 'User Enrollment', icon: UserPlus }
    ]
  },
  {
    id: 'integrations',
    label: 'Integrations',
    icon: Plug,
    defaultOpen: false,
    items: [
      { id: 'zoho_integration', label: 'Zoho Books', icon: Zap }
    ]
  }
]

interface GroupedNavigationProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
  onClose?: () => void
}

export function GroupedNavigation({ activeTab, onTabChange, onClose }: GroupedNavigationProps) {
  const [openGroups, setOpenGroups] = useState<string[]>(
    navigationGroups.filter(g => g.defaultOpen).map(g => g.id)
  )

  const toggleGroup = (groupId: string) => {
    setOpenGroups(prev =>
      prev.includes(groupId)
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    )
  }

  const handleTabClick = (tabId: Tab) => {
    onTabChange(tabId)
    onClose?.()
  }

  return (
    <nav className="p-3 space-y-1">
      {navigationGroups.map((group) => {
        const isOpen = openGroups.includes(group.id)
        const GroupIcon = group.icon
        const hasActiveItem = group.items.some(item => item.id === activeTab)

        return (
          <div key={group.id} className="space-y-1">
            {/* Group Header */}
            <button
              onClick={() => toggleGroup(group.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                hasActiveItem
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <GroupIcon className="w-4 h-4" />
                <span className="font-semibold text-sm">{group.label}</span>
              </div>
              {isOpen ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>

            {/* Group Items */}
            {isOpen && (
              <div className="ml-4 space-y-0.5 border-l-2 border-gray-200 pl-2">
                {group.items.map((item) => {
                  const ItemIcon = item.icon
                  const isActive = activeTab === item.id

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleTabClick(item.id)}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm ${
                        isActive
                          ? 'bg-blue-100 text-blue-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <ItemIcon className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </nav>
  )
}
