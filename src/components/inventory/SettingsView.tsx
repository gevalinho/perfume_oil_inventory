import React from 'react'
import { Settings } from 'lucide-react'

export function SettingsView() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
      <Settings className="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h3 className="text-xl font-semibold text-gray-900 mb-2">System Settings</h3>
      <p className="text-gray-600 mb-6">Configure locations, categories, users, and permissions</p>
      <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
          Manage Users
        </button>
        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
          Manage Locations
        </button>
        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
          Manage Categories
        </button>
        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
          System Settings
        </button>
      </div>
    </div>
  )
}
