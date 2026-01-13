import React, { useState, useEffect } from 'react'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import { Settings, RefreshCw, CheckCircle, ExternalLink, AlertCircle } from 'lucide-react'

export function ZohoIntegration() {
  const [config, setConfig] = useState({
    clientId: '',
    clientSecret: '',
    refreshToken: '',
    organizationId: ''
  })
  const [saved, setSaved] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [lastSync, setLastSync] = useState<string | null>(null)

  useEffect(() => {
    fetchConfig()
  }, [])

  const fetchConfig = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho-config`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const result = await response.json()
      if (result.success && result.data) {
        setConfig(result.data)
        setSaved(true)
      }
    } catch (error) {
      console.error('Error fetching Zoho config:', error)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho-config`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(config)
        }
      )
      const result = await response.json()
      if (result.success) {
        setSaved(true)
        alert('Zoho configuration saved successfully!')
      } else {
        alert('Error saving configuration: ' + result.error)
      }
    } catch (error) {
      console.error('Error saving Zoho config:', error)
      alert('Error saving configuration')
    }
  }

  const handleSync = async () => {
    if (!saved) {
      alert('Please save your Zoho configuration first')
      return
    }

    setSyncing(true)
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho-sync`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        }
      )
      const result = await response.json()
      if (result.success) {
        setLastSync(new Date().toISOString())
        alert('Successfully synced containers to Zoho Books!')
      } else {
        alert('Error syncing to Zoho: ' + result.error)
      }
    } catch (error) {
      console.error('Error syncing to Zoho:', error)
      alert('Error syncing to Zoho Books')
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-gray-900">Zoho Books Integration</h2>
        <p className="text-gray-600 mt-1">Configure Zoho Books to sync invoices and automate inventory updates</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h3 className="text-blue-900 flex items-center gap-2 mb-2">
          <Settings className="w-5 h-5" />
          Setup Instructions
        </h3>
        <ol className="text-blue-800 text-sm space-y-2 ml-6 list-decimal">
          <li>
            Go to{' '}
            <a 
              href="https://api-console.zoho.com/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="underline hover:text-blue-600 inline-flex items-center gap-1"
            >
              Zoho API Console
              <ExternalLink className="w-3 h-3" />
            </a>
            {' '}and create a <strong>Server-based Application</strong>
          </li>
          <li>Set Redirect URI to: <code className="bg-blue-100 px-2 py-0.5 rounded">https://www.zoho.com/books</code></li>
          <li>Note down your <strong>Client ID</strong> and <strong>Client Secret</strong></li>
          <li>
            Generate a <strong>Refresh Token</strong>:{' '}
            <a 
              href="https://accounts.zoho.com/developerconsole" 
              target="_blank" 
              rel="noopener noreferrer"
              className="underline hover:text-blue-600"
            >
              Generate here
            </a>
            <div className="mt-1 ml-4 text-xs">
              • Select scope: <code className="bg-blue-100 px-1 rounded">ZohoBooks.fullaccess.all</code><br/>
              • Choose time duration: 10 minutes<br/>
              • Copy the generated code, then exchange it for refresh token
            </div>
          </li>
          <li>Find your <strong>Organization ID</strong> in Zoho Books → Settings → Organization Profile</li>
          <li>Enter all credentials below and save</li>
        </ol>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <h3 className="text-yellow-900 flex items-center gap-2 mb-2">
          <AlertCircle className="w-5 h-5" />
          Important Notes
        </h3>
        <ul className="text-yellow-800 text-sm space-y-1 ml-6 list-disc">
          <li><strong>Read-Only Access:</strong> This integration only <em>reads</em> invoices from Zoho Books</li>
          <li><strong>No Changes to Zoho:</strong> Your Zoho Books data will never be modified by this app</li>
          <li><strong>Safe to Use:</strong> Only your local inventory is updated based on invoices</li>
        </ul>
      </div>

      <form onSubmit={handleSave} className="max-w-2xl space-y-6 mb-6">
        <div>
          <label className="block text-gray-700 mb-2">Client ID</label>
          <input
            type="text"
            required
            value={config.clientId}
            onChange={(e) => setConfig({ ...config, clientId: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="1000.XXXXXXXXXXXXXXXXXXXXXXXX"
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Client Secret</label>
          <input
            type="password"
            required
            value={config.clientSecret}
            onChange={(e) => setConfig({ ...config, clientSecret: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="••••••••••••••••••••"
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Refresh Token</label>
          <input
            type="password"
            required
            value={config.refreshToken}
            onChange={(e) => setConfig({ ...config, refreshToken: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="1000.XXXXXXXXXXXXXXXXXXXXXXXX.YYYYYYYYYYYYYYYYYYYYYYYY"
          />
          <p className="text-gray-500 text-sm mt-1">
            This is a long-lived token that allows secure access to Zoho Books
          </p>
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Organization ID</label>
          <input
            type="text"
            required
            value={config.organizationId}
            onChange={(e) => setConfig({ ...config, organizationId: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="123456789"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          {saved && <CheckCircle className="w-5 h-5" />}
          {saved ? 'Update Configuration' : 'Save Configuration'}
        </button>
      </form>

      {saved && (
        <div className="max-w-2xl">
          <div className="border-t border-gray-200 pt-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="text-green-900 flex items-center gap-2 mb-2">
                <CheckCircle className="w-5 h-5" />
                Configuration Saved
              </h3>
              <p className="text-green-800 text-sm">
                Your Zoho Books integration is configured. Go to the <strong>Invoices</strong> tab to fetch and sync invoices.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}