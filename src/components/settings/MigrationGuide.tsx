import React, { useState } from 'react'
import { CheckCircle, Copy, ExternalLink, ArrowRight } from 'lucide-react'
import { toast } from 'sonner@2.0.3'

export function MigrationGuide() {
  const [copied, setCopied] = useState(false)

  const sqlScript = `-- Run this in Supabase SQL Editor
-- Copy the entire script from /database-schema.sql`

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(sqlScript)
      setCopied(true)
      toast.success('SQL copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast.error('Failed to copy')
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Database Migration Guide</h1>
        <p className="text-blue-100">
          Follow these steps to migrate your inventory system from localStorage to PostgreSQL
        </p>
      </div>

      {/* Step 1 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
            1
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-2">Open Supabase SQL Editor</h3>
            <p className="text-gray-600 mb-4">
              Navigate to your Supabase project and open the SQL Editor
            </p>
            <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
              <li>Go to your Supabase project dashboard</li>
              <li>Click on "SQL Editor" in the left sidebar</li>
              <li>Click "New Query" to create a new SQL script</li>
            </ol>
            <a
              href="https://app.supabase.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <ExternalLink className="w-4 h-4" />
              Open Supabase Dashboard
            </a>
          </div>
        </div>
      </div>

      {/* Step 2 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
            2
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-2">Copy Database Schema</h3>
            <p className="text-gray-600 mb-4">
              Copy the SQL schema from the <code className="bg-gray-100 px-2 py-1 rounded">/database-schema.sql</code> file
            </p>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">database-schema.sql</span>
                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-2 px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
                >
                  {copied ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy SQL
                    </>
                  )}
                </button>
              </div>
              <pre className="text-xs text-gray-600 overflow-x-auto">
                {`-- PROFRAGRANCE INVENTORY DATABASE SCHEMA
-- See /database-schema.sql for full script

CREATE TABLE products (...);
CREATE TABLE stock_levels (...);
CREATE TABLE purchases (...);
CREATE TABLE sales (...);
...
`}
              </pre>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                💡 <strong>Tip:</strong> You can find the complete SQL script in the project root at <code className="bg-yellow-100 px-1 rounded">/database-schema.sql</code>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Step 3 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
            3
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-2">Execute SQL Script</h3>
            <p className="text-gray-600 mb-4">
              Paste the SQL into Supabase and run it
            </p>
            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              <li>Paste the entire SQL script into the SQL Editor</li>
              <li>Click the "Run" button (or press Ctrl+Enter / Cmd+Enter)</li>
              <li>Wait for the success message confirming table creation</li>
              <li>You should see a message: "✅ Database schema created successfully!"</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Step 4 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
            4
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-2">Migrate Your Data</h3>
            <p className="text-gray-600 mb-4">
              Use the Database Migration tool to transfer your localStorage data to PostgreSQL
            </p>
            <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
              <li>Go to the "Database Migration" tab in this app</li>
              <li>Click "Scan Data" to check your current localStorage</li>
              <li>Review the data summary to confirm everything looks correct</li>
              <li>Click "Migrate to Database" to start the migration</li>
              <li>Wait for confirmation that migration is complete</li>
              <li>Optionally clear localStorage when prompted</li>
            </ol>
            <a
              href="#database_migration"
              className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Go to Migration Tool
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Step 5 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold">
            ✓
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-2 text-green-700">Migration Complete!</h3>
            <p className="text-gray-600 mb-4">
              Your inventory system is now running on PostgreSQL with full multi-user support
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-900 mb-2">✨ New Features</h4>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>• Real-time multi-user synchronization</li>
                  <li>• Reliable cloud data storage</li>
                  <li>• Better performance & scalability</li>
                  <li>• Advanced querying & reporting</li>
                </ul>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">📊 What Changed</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Data now stored in PostgreSQL</li>
                  <li>• Real-time sync across devices</li>
                  <li>• localStorage no longer used</li>
                  <li>• Better data integrity & backups</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Troubleshooting */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-bold mb-4">🔧 Troubleshooting</h3>
        <div className="space-y-3">
          <details className="bg-white rounded border border-gray-200 p-4">
            <summary className="font-medium cursor-pointer">
              Error: "relation already exists"
            </summary>
            <p className="mt-2 text-sm text-gray-600">
              This means the tables are already created. You can skip Step 3 and go directly to Step 4 to migrate your data.
            </p>
          </details>

          <details className="bg-white rounded border border-gray-200 p-4">
            <summary className="font-medium cursor-pointer">
              Migration fails with errors
            </summary>
            <p className="mt-2 text-sm text-gray-600">
              Make sure the database schema was created successfully first. Check the Supabase logs for detailed error messages. You can also run the migration multiple times - it's safe and won't duplicate data.
            </p>
          </details>

          <details className="bg-white rounded border border-gray-200 p-4">
            <summary className="font-medium cursor-pointer">
              No data showing after migration
            </summary>
            <p className="mt-2 text-sm text-gray-600">
              Try refreshing the page. The app needs to reload to switch from localStorage mode to database mode. If the issue persists, check the browser console for error messages.
            </p>
          </details>
        </div>
      </div>
    </div>
  )
}
