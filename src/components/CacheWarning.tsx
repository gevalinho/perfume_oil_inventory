import React, { useEffect, useState } from 'react'
import { AlertTriangle, RefreshCw, X } from 'lucide-react'

export function CacheWarning() {
  const [show, setShow] = useState(false)
  const [countdown, setCountdown] = useState(10)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    // Check if this is likely a cache issue
    const checkCache = () => {
      // If localStorage has a version flag but code doesn't match, show warning
      const storedVersion = localStorage.getItem('app_version')
      const currentVersion = '2.1.0-cache-fix' // Updated with cache fix
      
      if (storedVersion && storedVersion !== currentVersion) {
        setShow(true)
      } else {
        localStorage.setItem('app_version', currentVersion)
      }
    }

    checkCache()
  }, [])

  useEffect(() => {
    if (show && !dismissed && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else if (show && !dismissed && countdown === 0) {
      // Auto-refresh after countdown
      handleRefresh()
    }
  }, [show, dismissed, countdown])

  if (!show || dismissed) return null

  const handleRefresh = () => {
    // Clear all caches before refresh
    if ('caches' in window) {
      caches.keys().then(function(names) {
        for (let name of names) {
          caches.delete(name)
        }
      })
    }
    
    // Unregister service workers
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(function(registrations) {
        for(let registration of registrations) {
          registration.unregister()
        }
      })
    }
    
    localStorage.setItem('app_version', '2.1.0-cache-fix')
    sessionStorage.setItem('cache_cleared', 'true')
    
    // Force hard reload
    window.location.reload(true)
  }

  const handleDismiss = () => {
    setDismissed(true)
    localStorage.setItem('cache_warning_dismissed', 'true')
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-4 shadow-2xl border-b-4 border-red-600">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <AlertTriangle className="w-8 h-8 flex-shrink-0 animate-pulse mt-1" />
            <div className="flex-1">
              <p className="text-xl font-bold mb-2">⚠️ CACHE UPDATE REQUIRED</p>
              <p className="text-sm mb-3">
                Your browser is using outdated files. This may cause the error: 
                <strong className="block mt-1 font-mono bg-red-900/50 px-2 py-1 rounded">
                  "useAuth must be used within an AuthProvider"
                </strong>
              </p>
              <div className="bg-white/20 rounded-lg p-3 mb-3">
                <p className="font-semibold mb-2">To fix this immediately:</p>
                <ul className="text-sm space-y-1 list-disc list-inside">
                  <li><strong>Windows/Linux:</strong> Press <kbd className="px-2 py-1 bg-black/30 rounded font-mono">Ctrl + Shift + R</kbd></li>
                  <li><strong>Mac:</strong> Press <kbd className="px-2 py-1 bg-black/30 rounded font-mono">Cmd + Shift + R</kbd></li>
                  <li><strong>Mobile:</strong> Clear browser cache in settings</li>
                </ul>
              </div>
              <p className="text-xs opacity-90">
                Auto-refreshing in <strong className="text-lg font-bold">{countdown}</strong> seconds...
              </p>
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-6 py-3 bg-white text-red-600 rounded-lg hover:bg-red-50 transition-all shadow-lg font-bold whitespace-nowrap transform hover:scale-105"
            >
              <RefreshCw className="w-5 h-5" />
              Refresh Now
            </button>
            <button
              onClick={handleDismiss}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              title="Dismiss (not recommended)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}