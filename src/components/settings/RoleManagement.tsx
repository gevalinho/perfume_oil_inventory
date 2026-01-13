import React, { useState, useEffect } from 'react'
import { Shield, Users, Lock, Eye, Edit, Save, X } from 'lucide-react'

interface UserRole {
  id: string
  name: string
  email: string
  role: 'admin' | 'manager' | 'staff' | 'viewer'
  permissions: {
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
}

const roleTemplates = {
  admin: {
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
  },
  manager: {
    viewDashboard: true,
    manageProducts: true,
    recordPurchases: true,
    recordSales: true,
    recordTransfers: true,
    recordDispensing: true,
    performAudits: true,
    viewReports: true,
    manageBackup: false,
    viewAlerts: true,
    scanBarcodes: true,
    manageUsers: false
  },
  staff: {
    viewDashboard: true,
    manageProducts: false,
    recordPurchases: false,
    recordSales: true,
    recordTransfers: true,
    recordDispensing: true,
    performAudits: true,
    viewReports: false,
    manageBackup: false,
    viewAlerts: true,
    scanBarcodes: true,
    manageUsers: false
  },
  viewer: {
    viewDashboard: true,
    manageProducts: false,
    recordPurchases: false,
    recordSales: false,
    recordTransfers: false,
    recordDispensing: false,
    performAudits: false,
    viewReports: true,
    manageBackup: false,
    viewAlerts: true,
    scanBarcodes: true,
    manageUsers: false
  }
}

export function RoleManagement() {
  const [users, setUsers] = useState<UserRole[]>([])
  const [editingUser, setEditingUser] = useState<string | null>(null)

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = () => {
    const stored = localStorage.getItem('inventory_users')
    if (stored) {
      setUsers(JSON.parse(stored))
    } else {
      // Initialize with default admin user
      const defaultUsers: UserRole[] = [
        {
          id: '1',
          name: 'Admin User',
          email: 'admin@perfume.com',
          role: 'admin',
          permissions: roleTemplates.admin
        }
      ]
      setUsers(defaultUsers)
      localStorage.setItem('inventory_users', JSON.stringify(defaultUsers))
    }
  }

  const saveUsers = (updatedUsers: UserRole[]) => {
    localStorage.setItem('inventory_users', JSON.stringify(updatedUsers))
    setUsers(updatedUsers)
  }

  const updateUserRole = (userId: string, newRole: 'admin' | 'manager' | 'staff' | 'viewer') => {
    const updatedUsers = users.map(user => 
      user.id === userId 
        ? { ...user, role: newRole, permissions: roleTemplates[newRole] }
        : user
    )
    saveUsers(updatedUsers)
  }

  const togglePermission = (userId: string, permission: keyof UserRole['permissions']) => {
    const updatedUsers = users.map(user => 
      user.id === userId 
        ? { 
            ...user, 
            permissions: { 
              ...user.permissions, 
              [permission]: !user.permissions[permission] 
            } 
          }
        : user
    )
    saveUsers(updatedUsers)
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-700 border-red-200'
      case 'manager': return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'staff': return 'bg-green-100 text-green-700 border-green-200'
      case 'viewer': return 'bg-gray-100 text-gray-700 border-gray-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const permissionLabels: { [K in keyof UserRole['permissions']]: string } = {
    viewDashboard: 'View Dashboard',
    manageProducts: 'Manage Products',
    recordPurchases: 'Record Purchases',
    recordSales: 'Record Sales',
    recordTransfers: 'Record Transfers',
    recordDispensing: 'Record Dispensing',
    performAudits: 'Perform Audits',
    viewReports: 'View Reports',
    manageBackup: 'Manage Backup/Restore',
    viewAlerts: 'View Stock Alerts',
    scanBarcodes: 'Use Barcode Scanner',
    manageUsers: 'Manage Users & Roles'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Shield className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Role-Based Access Control</h3>
            <p className="text-sm text-gray-600">Manage user permissions and access levels</p>
          </div>
        </div>

        {/* Role Templates Info */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-xs font-medium text-red-600 mb-1">ADMIN</p>
            <p className="text-xs text-red-700">Full system access</p>
          </div>
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs font-medium text-blue-600 mb-1">MANAGER</p>
            <p className="text-xs text-blue-700">All operations, no admin</p>
          </div>
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-xs font-medium text-green-600 mb-1">STAFF</p>
            <p className="text-xs text-green-700">Daily operations only</p>
          </div>
          <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-xs font-medium text-gray-600 mb-1">VIEWER</p>
            <p className="text-xs text-gray-700">Read-only access</p>
          </div>
        </div>
      </div>

      {/* Users List */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <h4 className="font-semibold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5" />
            System Users
          </h4>
        </div>

        <div className="divide-y divide-gray-200">
          {users.map((user) => (
            <div key={user.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h5 className="font-semibold text-gray-900">{user.name}</h5>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getRoleBadgeColor(user.role)}`}>
                      {user.role.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={user.role}
                    onChange={(e) => updateUserRole(user.id, e.target.value as any)}
                    className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="staff">Staff</option>
                    <option value="viewer">Viewer</option>
                  </select>

                  <button
                    onClick={() => setEditingUser(editingUser === user.id ? null : user.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      editingUser === user.id
                        ? 'bg-blue-100 text-blue-600'
                        : 'hover:bg-gray-100 text-gray-600'
                    }`}
                  >
                    {editingUser === user.id ? <X className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Permissions Grid */}
              {editingUser === user.id && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-xs font-medium text-gray-600 mb-3">CUSTOM PERMISSIONS</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {(Object.keys(user.permissions) as Array<keyof UserRole['permissions']>).map((permission) => (
                      <label key={permission} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={user.permissions[permission]}
                          onChange={() => togglePermission(user.id, permission)}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 group-hover:text-gray-900">
                          {permissionLabels[permission]}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Permission Matrix */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <h4 className="font-semibold text-gray-900">Permission Matrix</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Permission</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase">Admin</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase">Manager</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase">Staff</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase">Viewer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {(Object.keys(permissionLabels) as Array<keyof UserRole['permissions']>).map((permission) => (
                <tr key={permission} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">{permissionLabels[permission]}</td>
                  <td className="px-4 py-3 text-center">
                    {roleTemplates.admin[permission] ? (
                      <span className="inline-block w-5 h-5 bg-green-500 rounded-full"></span>
                    ) : (
                      <span className="inline-block w-5 h-5 bg-gray-300 rounded-full"></span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {roleTemplates.manager[permission] ? (
                      <span className="inline-block w-5 h-5 bg-green-500 rounded-full"></span>
                    ) : (
                      <span className="inline-block w-5 h-5 bg-gray-300 rounded-full"></span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {roleTemplates.staff[permission] ? (
                      <span className="inline-block w-5 h-5 bg-green-500 rounded-full"></span>
                    ) : (
                      <span className="inline-block w-5 h-5 bg-gray-300 rounded-full"></span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {roleTemplates.viewer[permission] ? (
                      <span className="inline-block w-5 h-5 bg-green-500 rounded-full"></span>
                    ) : (
                      <span className="inline-block w-5 h-5 bg-gray-300 rounded-full"></span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Help Section */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <Lock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-yellow-900 mb-2">Security Best Practices</h4>
            <ul className="text-sm text-yellow-800 space-y-1">
              <li>🔐 <strong>Admin:</strong> Limit to owners/senior managers only</li>
              <li>👔 <strong>Manager:</strong> For location managers and supervisors</li>
              <li>👤 <strong>Staff:</strong> For warehouse/store workers doing daily operations</li>
              <li>👁️ <strong>Viewer:</strong> For accountants, auditors, or read-only access</li>
              <li>⚠️ <strong>Tip:</strong> Regularly review user permissions and remove inactive users</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
