import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'

interface UserPermissions {
  viewDashboard: boolean
  manageProducts: boolean
  recordPurchases: boolean
  recordSales: boolean
  recordTransfers: boolean
  recordDispensing: boolean
  performAudits: boolean
  viewReports: boolean
  manageBackup: boolean
  viewAlerts: boolean
  scanBarcodes: boolean
  manageUsers: boolean
}

const defaultAdminPermissions: UserPermissions = {
  viewDashboard: true,
  manageProducts: true,
  recordPurchases: true,
  recordSales: true,
  recordTransfers: true,
  recordDispensing: true,
  performAudits: true,
  viewReports: true,
  manageBackup: true,
  viewAlerts: true,
  scanBarcodes: true,
  manageUsers: true
}

export function usePermissions() {
  const { user } = useAuth()
  const [permissions, setPermissions] = useState<UserPermissions>(defaultAdminPermissions)
  const [role, setRole] = useState<string>('admin')

  useEffect(() => {
    if (!user) {
      setPermissions(defaultAdminPermissions)
      setRole('admin')
      return
    }

    // Load user permissions from localStorage
    const stored = localStorage.getItem('inventory_users')
    if (stored) {
      const users = JSON.parse(stored)
      const currentUser = users.find((u: any) => u.email === user.email)
      
      if (currentUser) {
        setPermissions(currentUser.permissions)
        setRole(currentUser.role)
      } else {
        // Default to admin if user not found
        setPermissions(defaultAdminPermissions)
        setRole('admin')
      }
    } else {
      // Default to admin if no users configured
      setPermissions(defaultAdminPermissions)
      setRole('admin')
    }
  }, [user])

  const hasPermission = (permission: keyof UserPermissions): boolean => {
    return permissions[permission] || false
  }

  const canAccessTab = (tab: string): boolean => {
    const tabPermissions: { [key: string]: keyof UserPermissions } = {
      dashboard: 'viewDashboard',
      products: 'manageProducts',
      purchases: 'recordPurchases',
      sales: 'recordSales',
      transfers: 'recordTransfers',
      dispensing: 'recordDispensing',
      audit: 'performAudits',
      reports: 'viewReports',
      backup_restore: 'manageBackup',
      low_stock_alerts: 'viewAlerts',
      barcode_scanner: 'scanBarcodes',
      role_management: 'manageUsers'
    }

    const requiredPermission = tabPermissions[tab]
    return requiredPermission ? hasPermission(requiredPermission) : true
  }

  return {
    permissions,
    role,
    hasPermission,
    canAccessTab,
    isAdmin: role === 'admin',
    isManager: role === 'manager',
    isStaff: role === 'staff',
    isViewer: role === 'viewer'
  }
}
