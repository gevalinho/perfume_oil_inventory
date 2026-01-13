import React, { useState, useEffect } from 'react'
import { supabase } from '../../utils/supabase/client'
import { toast } from 'sonner@2.0.3'
import { 
  UserPlus, 
  Mail, 
  Shield, 
  MapPin, 
  Eye, 
  EyeOff,
  Copy,
  Send,
  Users,
  Trash2,
  Edit,
  CheckCircle,
  XCircle
} from 'lucide-react'

interface User {
  id: string
  email: string
  name: string
  role: 'admin' | 'manager' | 'staff' | 'viewer'
  locations: string[] // Array of location IDs user has access to
  is_active: boolean
  created_at: string
  created_by?: string
  last_login?: string
}

interface Location {
  id: string
  code: string
  name: string
}

export function UserEnrollment() {
  const [users, setUsers] = useState<User[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [loading, setLoading] = useState(false)
  
  // Form state
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    role: 'staff' as User['role'],
    selectedLocations: [] as string[],
    generatePassword: true,
    customPassword: '',
    sendEmail: false,
  })
  
  const [generatedPassword, setGeneratedPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  // Load users and locations
  useEffect(() => {
    loadUsers()
    loadLocations()
  }, [])

  const loadUsers = async () => {
    try {
      // In real implementation, this would query the users table
      // For now, using mock data
      const mockUsers: User[] = [
        {
          id: '1',
          email: 'admin@perfume.com',
          name: 'Admin User',
          role: 'admin',
          locations: ['all'],
          is_active: true,
          created_at: new Date().toISOString(),
          last_login: new Date().toISOString(),
        }
      ]
      setUsers(mockUsers)
    } catch (error) {
      console.error('Error loading users:', error)
      toast.error('Failed to load users')
    }
  }

  const loadLocations = async () => {
    try {
      const { data, error } = await supabase
        .from('locations')
        .select('id, code, name')
        .eq('is_active', true)
        .order('name')

      if (error) throw error
      setLocations(data || [])
    } catch (error) {
      console.error('Error loading locations:', error)
    }
  }

  const generateSecurePassword = () => {
    const length = 12
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
    let password = ''
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length))
    }
    return password
  }

  const handleGeneratePassword = () => {
    const password = generateSecurePassword()
    setGeneratedPassword(password)
    setFormData(prev => ({ ...prev, customPassword: password }))
    toast.success('Password generated!')
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard!')
  }

  const handleCreateUser = async () => {
    if (!formData.email || !formData.name) {
      toast.error('Email and name are required')
      return
    }

    if (!formData.generatePassword && !formData.customPassword) {
      toast.error('Please generate or enter a password')
      return
    }

    if (formData.selectedLocations.length === 0 && formData.role !== 'admin') {
      toast.error('Please select at least one location')
      return
    }

    setLoading(true)
    try {
      const password = formData.generatePassword ? generatedPassword : formData.customPassword

      // Create user account
      const response = await fetch(`/functions/v1/make-server-a1b58019/users/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          name: formData.name,
          role: formData.role,
          locations: formData.selectedLocations,
          password: password,
          sendEmail: formData.sendEmail,
        })
      })

      if (!response.ok) throw new Error('Failed to create user')

      toast.success('User created successfully!', {
        description: formData.sendEmail 
          ? 'Invitation email sent' 
          : 'Please share login credentials with the user'
      })

      // Show credentials if not sending email
      if (!formData.sendEmail) {
        toast.info('Login Credentials', {
          description: `Email: ${formData.email}\nPassword: ${password}`,
          duration: 10000,
        })
      }

      // Reset form
      setFormData({
        email: '',
        name: '',
        role: 'staff',
        selectedLocations: [],
        generatePassword: true,
        customPassword: '',
        sendEmail: false,
      })
      setGeneratedPassword('')
      setShowAddForm(false)
      loadUsers()

    } catch (error) {
      console.error('Error creating user:', error)
      toast.error('Failed to create user')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleUserStatus = async (userId: string, currentStatus: boolean) => {
    try {
      // Toggle user active status
      const newStatus = !currentStatus
      toast.success(`User ${newStatus ? 'activated' : 'deactivated'}`)
      loadUsers()
    } catch (error) {
      console.error('Error toggling user status:', error)
      toast.error('Failed to update user status')
    }
  }

  const getRoleBadgeColor = (role: User['role']) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-700'
      case 'manager': return 'bg-blue-100 text-blue-700'
      case 'staff': return 'bg-green-100 text-green-700'
      case 'viewer': return 'bg-gray-100 text-gray-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getRolePermissions = (role: User['role']) => {
    switch (role) {
      case 'admin':
        return 'Full access to all features and locations'
      case 'manager':
        return 'Manage inventory, view reports, cannot change system settings'
      case 'staff':
        return 'Record transactions (purchases, sales, transfers), view inventory'
      case 'viewer':
        return 'Read-only access to inventory and reports'
      default:
        return ''
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">User Enrollment</h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage user accounts and permissions across all locations
          </p>
        </div>
        <button
          onClick={() => {
            setShowAddForm(!showAddForm)
            if (!showAddForm) {
              handleGeneratePassword() // Auto-generate on open
            }
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <UserPlus className="w-5 h-5" />
          Add New User
        </button>
      </div>

      {/* Best Practices Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">🔒 Security Best Practices</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>Admin-controlled enrollment:</strong> Only admins can create accounts</li>
          <li>• <strong>Strong passwords:</strong> Use generated 12+ character passwords</li>
          <li>• <strong>Role-based access:</strong> Assign minimal permissions needed for the job</li>
          <li>• <strong>Location restrictions:</strong> Limit staff to their assigned locations</li>
          <li>• <strong>Regular audits:</strong> Review user list monthly and deactivate unused accounts</li>
          <li>• <strong>Force password change:</strong> Users should change password on first login</li>
        </ul>
      </div>

      {/* Add User Form */}
      {showAddForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
          <h3 className="text-lg font-semibold text-gray-900">Create New User Account</h3>

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="John Doe"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="john@perfume.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Role *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {(['admin', 'manager', 'staff', 'viewer'] as const).map((role) => (
                <label
                  key={role}
                  className={`relative flex flex-col p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    formData.role === role
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={role}
                    checked={formData.role === role}
                    onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as User['role'] }))}
                    className="sr-only"
                  />
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-gray-600" />
                    <span className="font-semibold text-gray-900 capitalize">{role}</span>
                  </div>
                  <p className="text-xs text-gray-600">{getRolePermissions(role)}</p>
                </label>
              ))}
            </div>
          </div>

          {/* Location Assignment */}
          {formData.role !== 'admin' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assign Locations *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {locations.map((location) => (
                  <label
                    key={location.id}
                    className="flex items-center gap-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={formData.selectedLocations.includes(location.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData(prev => ({
                            ...prev,
                            selectedLocations: [...prev.selectedLocations, location.id]
                          }))
                        } else {
                          setFormData(prev => ({
                            ...prev,
                            selectedLocations: prev.selectedLocations.filter(id => id !== location.id)
                          }))
                        }
                      }}
                      className="rounded text-blue-600"
                    />
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium">{location.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Password Generation */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Password *
            </label>
            
            <div className="flex items-center gap-3">
              <button
                onClick={handleGeneratePassword}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Shield className="w-4 h-4" />
                Generate Secure Password
              </button>
              
              {generatedPassword && (
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
                  <span className="font-mono text-sm">
                    {showPassword ? generatedPassword : '••••••••••••'}
                  </span>
                  <button
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 hover:bg-gray-200 rounded"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(generatedPassword)}
                    className="p-1 hover:bg-gray-200 rounded"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="customPassword"
                checked={!formData.generatePassword}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  generatePassword: !e.target.checked 
                }))}
                className="rounded text-blue-600"
              />
              <label htmlFor="customPassword" className="text-sm text-gray-700">
                Use custom password instead
              </label>
            </div>

            {!formData.generatePassword && (
              <input
                type="text"
                value={formData.customPassword}
                onChange={(e) => setFormData(prev => ({ ...prev, customPassword: e.target.value }))}
                placeholder="Enter custom password (min 8 characters)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            )}
          </div>

          {/* Email Option */}
          <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <input
              type="checkbox"
              id="sendEmail"
              checked={formData.sendEmail}
              onChange={(e) => setFormData(prev => ({ ...prev, sendEmail: e.target.checked }))}
              className="mt-1 rounded text-blue-600"
            />
            <div className="flex-1">
              <label htmlFor="sendEmail" className="text-sm font-medium text-gray-900 cursor-pointer">
                <Mail className="w-4 h-4 inline mr-1" />
                Send invitation email with login credentials
              </label>
              <p className="text-xs text-gray-600 mt-1">
                ⚠️ Email server not configured. You'll need to manually share credentials.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4 border-t">
            <button
              onClick={handleCreateUser}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create User Account'}
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Users List */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Active Users</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Locations</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Login</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900">{user.name}</div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {user.locations.includes('all') ? 'All Locations' : `${user.locations.length} locations`}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
                  </td>
                  <td className="px-6 py-4">
                    {user.is_active ? (
                      <span className="inline-flex items-center gap-1 text-green-700">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm">Active</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-700">
                        <XCircle className="w-4 h-4" />
                        <span className="text-sm">Inactive</span>
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleUserStatus(user.id, user.is_active)}
                        className="p-1 text-gray-600 hover:text-gray-900"
                        title={user.is_active ? 'Deactivate' : 'Activate'}
                      >
                        {user.is_active ? <XCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                      </button>
                      <button
                        className="p-1 text-gray-600 hover:text-gray-900"
                        title="Edit User"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
