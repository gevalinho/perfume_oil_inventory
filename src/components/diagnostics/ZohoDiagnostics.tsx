import React, { useState, useEffect } from 'react'
import { AlertTriangle, CheckCircle, Loader, RefreshCw, XCircle, Building2 } from 'lucide-react'
import { projectId, publicAnonKey } from '../../utils/supabase/info'

export function ZohoDiagnostics() {
  const [loading, setLoading] = useState(false)
  const [diagnostics, setDiagnostics] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [organizations, setOrganizations] = useState<any[]>([])
  const [loadingOrgs, setLoadingOrgs] = useState(false)
  const [orgsError, setOrgsError] = useState<string | null>(null)

  const runDiagnostics = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho/diagnostics`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      setDiagnostics(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run diagnostics')
    } finally {
      setLoading(false)
    }
  }

  const fetchOrganizations = async () => {
    setLoadingOrgs(true)
    setOrgsError(null)
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho/organizations`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      setOrganizations(data)
    } catch (err) {
      setOrgsError(err instanceof Error ? err.message : 'Failed to fetch organizations')
    } finally {
      setLoadingOrgs(false)
    }
  }

  useEffect(() => {
    runDiagnostics()
    fetchOrganizations()
  }, [])

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">🔍 Zoho Integration Diagnostics</h1>
            <p className="text-gray-600 mt-1">
              Check your Zoho Books integration configuration and troubleshoot issues
            </p>
          </div>
          <button
            onClick={runDiagnostics}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Running...' : 'Re-run Test'}
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-900">Failed to run diagnostics</h3>
              <p className="text-red-700 mt-1">{error}</p>
              <p className="text-sm text-red-600 mt-2">
                This might be a CORS issue or the server is not responding. Check that your Supabase Edge Function is deployed.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && !diagnostics && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12">
          <div className="text-center">
            <Loader className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Running diagnostics...</p>
          </div>
        </div>
      )}

      {/* Results */}
      {diagnostics && (
        <>
          {/* Environment Variables */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Environment Variables</h3>
            <div className="space-y-3">
              {Object.entries(diagnostics.environment_variables || {}).map(([key, value]) => {
                const isSet = String(value).includes('✅')
                return (
                  <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {isSet ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <code className="text-sm font-mono">{key}</code>
                    </div>
                    <span className={`text-sm ${isSet ? 'text-green-700' : 'text-red-700'}`}>
                      {String(value)}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Token Refresh Test */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Token Refresh Test</h3>
            
            {diagnostics.token_refresh_test && (
              <div className="space-y-4">
                {/* Result Summary */}
                <div className={`p-4 rounded-lg border-2 ${
                  diagnostics.token_refresh_test.result?.includes('SUCCESS')
                    ? 'bg-green-50 border-green-200'
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-start gap-3">
                    {diagnostics.token_refresh_test.result?.includes('SUCCESS') ? (
                      <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">
                        {diagnostics.token_refresh_test.result || 'Unknown'}
                      </h4>
                      {diagnostics.token_refresh_test.error && (
                        <p className="text-sm text-red-700 mt-1">
                          {diagnostics.token_refresh_test.error}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* API Response Details */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-2">API Response</h5>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">HTTP Status:</span>
                      <code className={`px-2 py-1 rounded ${
                        diagnostics.token_refresh_test.status === 200
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {diagnostics.token_refresh_test.status} {diagnostics.token_refresh_test.status_text}
                      </code>
                    </div>
                    <div className="mt-3">
                      <span className="text-sm text-gray-600 block mb-1">Response Body:</span>
                      <pre className="bg-gray-900 text-gray-100 p-3 rounded-lg text-xs overflow-auto max-h-64">
                        {JSON.stringify(diagnostics.token_refresh_test.response, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Recommendations */}
          {diagnostics.recommendations && diagnostics.recommendations.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {diagnostics.recommendations[0].includes('✅') ? '✅ Next Steps' : '⚠️ Recommended Actions'}
              </h3>
              <div className="space-y-3">
                {diagnostics.recommendations.map((rec: string, i: number) => {
                  const isSuccess = rec.includes('✅')
                  const isError = rec.includes('❌')
                  return (
                    <div
                      key={i}
                      className={`p-4 rounded-lg ${
                        isSuccess
                          ? 'bg-green-50 border border-green-200'
                          : isError
                          ? 'bg-red-50 border border-red-200'
                          : 'bg-yellow-50 border border-yellow-200'
                      }`}
                    >
                      <p className={`text-sm font-mono ${
                        isSuccess ? 'text-green-800' : isError ? 'text-red-800' : 'text-yellow-800'
                      }`}>
                        {rec}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Timestamp */}
          <div className="text-center text-xs text-gray-500">
            Last run: {diagnostics.timestamp ? new Date(diagnostics.timestamp).toLocaleString() : 'N/A'}
          </div>
        </>
      )}

      {/* Help Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-semibold text-blue-900 mb-3">📘 Need Help?</h3>
        <div className="space-y-2 text-sm text-blue-800">
          <p>
            <strong>Issue with credentials?</strong> Visit{' '}
            <a
              href="https://api-console.zoho.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-blue-600"
            >
              Zoho API Console
            </a>{' '}
            to verify your Client ID and Secret.
          </p>
          <p>
            <strong>Need to generate a new refresh token?</strong> Follow these steps:
          </p>
          <ol className="list-decimal list-inside ml-4 space-y-1">
            <li>Go to <a href="https://accounts.zoho.com/developerconsole" target="_blank" rel="noopener noreferrer" className="underline">Zoho Developer Console</a></li>
            <li>Select your client → Generate Code</li>
            <li>Scope: <code className="bg-blue-100 px-1 rounded">ZohoBooks.fullaccess.all</code></li>
            <li>Duration: 10 minutes</li>
            <li>Exchange code for refresh token using Zoho's OAuth flow</li>
            <li>Update <code className="bg-blue-100 px-1 rounded">ZOHO_REFRESH_TOKEN</code> in Supabase</li>
          </ol>
        </div>
      </div>

      {/* Organizations Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">🏢 Your Zoho Organizations</h3>
          <button
            onClick={fetchOrganizations}
            disabled={loadingOrgs}
            className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingOrgs ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
        
        {loadingOrgs && (
          <div className="text-center py-8">
            <Loader className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Fetching organizations...</p>
          </div>
        )}
        
        {orgsError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-red-900">Failed to fetch organizations</h4>
                <p className="text-red-700 text-sm mt-1">{orgsError}</p>
              </div>
            </div>
          </div>
        )}
        
        {!loadingOrgs && !orgsError && organizations.organizations && organizations.organizations.length > 0 && (
          <>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-yellow-800">
                ⚠️ <strong>Wrong Organization ID?</strong> Copy the correct <code className="bg-yellow-100 px-1 rounded">organization_id</code> below and update <code className="bg-yellow-100 px-1 rounded">ZOHO_ORGANIZATION_ID</code> in your Supabase secrets.
              </p>
            </div>
            
            <div className="space-y-3">
              {organizations.organizations.map((org: any) => (
                <div key={org.organization_id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <Building2 className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <div className="font-medium text-gray-900">{org.name}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          Currency: {org.currency_code} • Tax Basis: {org.tax_basis || 'N/A'}
                        </div>
                        <div className="mt-2">
                          <span className="text-xs text-gray-600">Organization ID:</span>
                          <code className="ml-2 px-2 py-1 bg-gray-900 text-green-400 rounded text-xs font-mono">
                            {org.organization_id}
                          </code>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(org.organization_id)
                              alert('Organization ID copied to clipboard!')
                            }}
                            className="ml-2 text-xs text-blue-600 hover:text-blue-700 underline"
                          >
                            Copy
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
        
        {!loadingOrgs && !orgsError && (!organizations.organizations || organizations.organizations.length === 0) && (
          <p className="text-gray-500 text-sm text-center py-8">
            No organizations found. Make sure your access token is valid.
          </p>
        )}
      </div>
    </div>
  )
}