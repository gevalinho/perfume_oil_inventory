import React from 'react'
import { useAuth } from '../contexts/AuthContext'
import { LogOut, User } from 'lucide-react'

export function Header() {
  const { user, signOut } = useAuth()

  const handleSignOut = async () => {
    if (confirm('Are you sure you want to sign out?')) {
      await signOut()
    }
  }

  const userName = user?.user_metadata?.name || user?.email?.split('@')[0] || 'User'

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-gray-900 text-xl sm:text-2xl md:text-3xl truncate">Perfume Inventory Manager</h1>
            <p className="text-gray-600 mt-1 text-sm hidden sm:block">Manage bulk inventory and dispense to containers</p>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
            <div className="hidden md:flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-100 rounded-lg">
              <User className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
              <span className="text-gray-700 text-sm sm:text-base">{userName}</span>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm sm:text-base"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}