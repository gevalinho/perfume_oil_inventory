import React, { useState, useEffect } from 'react'
import { supabase } from './utils/supabase/client'
import { User } from '@supabase/supabase-js'

console.log('🧪 TestAuth component loaded')

export function TestAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  console.log('🧪 TestAuth rendering - loading:', loading, 'user:', user?.email || 'none')

  useEffect(() => {
    console.log('🧪 TestAuth: useEffect started')
    
    const initAuth = async () => {
      try {
        console.log('🧪 TestAuth: Calling getSession()...')
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('🧪 TestAuth: getSession error:', error)
          setError(error.message)
        } else {
          console.log('🧪 TestAuth: Session:', session ? 'found' : 'none')
          setUser(session?.user || null)
        }
      } catch (err) {
        console.error('🧪 TestAuth: Exception:', err)
        setError(String(err))
      } finally {
        setLoading(false)
        console.log('🧪 TestAuth: Loading complete')
      }
    }

    initAuth()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Testing Auth...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <h2 className="text-red-800 mb-2">Auth Error</h2>
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
        <h1 className="text-2xl mb-4">Auth Test</h1>
        {user ? (
          <div className="bg-green-50 border border-green-200 rounded p-4">
            <p className="text-green-800">✅ Logged in as:</p>
            <p className="text-green-600 mt-2">{user.email}</p>
          </div>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
            <p className="text-yellow-800">⚠️ Not logged in</p>
            <p className="text-yellow-600 text-sm mt-2">Please use the login form</p>
          </div>
        )}
      </div>
    </div>
  )
}
