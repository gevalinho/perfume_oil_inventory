import React, { createContext, useState, useEffect, useContext, useCallback } from 'react'
import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from '../utils/supabase/info'

console.log('🚀 AuthContext v4.1.0 loading...')

interface AuthContextType {
  user: any | null
  session: any | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string, name: string) => Promise<{ error: any }>
  signOut: () => Promise<void>
}

const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
)

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  console.log('🟢🟢🟢 AuthProvider v4.1.0 RENDERING!')
  
  const [user, setUser] = useState<any | null>(null)
  const [session, setSession] = useState<any | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    console.log('🟢 useEffect: Checking session...')
    
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('🟢 Session result:', session ? 'LOGGED IN' : 'NOT LOGGED IN')
      setSession(session)
      setUser(session?.user ?? null)
    }).catch(err => {
      console.error('🔴 Session error:', err)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log('🟢 Auth change:', _event)
      setSession(session)
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    console.log('🟢 signIn called:', email)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }, [])

  const signUp = useCallback(async (email: string, password: string, name: string) => {
    console.log('🟢 signUp called:', email)
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/signup`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password, name })
      }
    )
    const result = await response.json()
    if (!result.success) {
      return { error: new Error(result.error) }
    }
    return await signIn(email, password)
  }, [signIn])

  const signOut = useCallback(async () => {
    console.log('🟢 signOut called')
    await supabase.auth.signOut()
  }, [])

  const value = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
  }

  console.log('🟢 AuthProvider returning children with context value')
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  console.log('🔵 useAuth called')
  const context = useContext(AuthContext)
  console.log('🔵 useAuth context:', context === undefined ? 'UNDEFINED!' : 'defined')
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  
  return context
}
