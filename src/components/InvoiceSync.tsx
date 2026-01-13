import React, { useState, useEffect } from 'react'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import { FileText, RefreshCw, CheckCircle, XCircle, AlertCircle, Download } from 'lucide-react'

interface Invoice {
  invoice_id: string
  invoice_number: string
  customer_name: string
  date: string
  total: number
  status: string
  created_time: string
}

interface ProcessedInvoice {
  invoiceId: string
  invoiceNumber: string
  processedAt: string
  updatedContainers: Array<{
    perfumeName: string
    sizeML: number
    soldQuantity: number
    remainingQuantity: number
  }>
  errors: Array<{
    item: string
    error: string
  }>
}

export function InvoiceSync() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [processedInvoices, setProcessedInvoices] = useState<ProcessedInvoice[]>([])
  const [loading, setLoading] = useState(false)
  const [processing, setProcessing] = useState<string | null>(null)
  const [zohoConfigured, setZohoConfigured] = useState(false)

  useEffect(() => {
    checkZohoConfig()
    fetchProcessedInvoices()
  }, [])

  const checkZohoConfig = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho-config`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const result = await response.json()
      setZohoConfigured(result.success && result.data)
    } catch (error) {
      console.error('Error checking Zoho config:', error)
    }
  }

  const fetchInvoices = async () => {
    setLoading(true)
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/zoho-invoices`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const result = await response.json()
      if (result.success) {
        setInvoices(result.data)
      } else {
        alert('Error fetching invoices: ' + result.error)
      }
    } catch (error) {
      console.error('Error fetching invoices:', error)
      alert('Error fetching invoices from Zoho Books')
    } finally {
      setLoading(false)
    }
  }

  const fetchProcessedInvoices = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/processed-invoices`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const result = await response.json()
      if (result.success) {
        setProcessedInvoices(result.data)
      }
    } catch (error) {
      console.error('Error fetching processed invoices:', error)
    }
  }

  const processInvoice = async (invoiceId: string) => {
    setProcessing(invoiceId)
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/process-invoice`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ invoiceId })
        }
      )
      const result = await response.json()
      if (result.success) {
        const data = result.data
        if (data.errors.length > 0) {
          alert(
            `Invoice ${data.invoiceNumber} processed with warnings:\n\n` +
            `Updated: ${data.updatedContainers.length} containers\n` +
            `Errors: ${data.errors.length}\n\n` +
            data.errors.map((e: any) => `- ${e.item}: ${e.error}`).join('\n')
          )
        } else {
          alert(`Invoice ${data.invoiceNumber} processed successfully!\n${data.updatedContainers.length} containers updated.`)
        }
        fetchInvoices()
        fetchProcessedInvoices()
      } else {
        alert('Error processing invoice: ' + result.error)
      }
    } catch (error) {
      console.error('Error processing invoice:', error)
      alert('Error processing invoice')
    } finally {
      setProcessing(null)
    }
  }

  const updateSyncTimestamp = async () => {
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/update-sync-timestamp`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
    } catch (error) {
      console.error('Error updating sync timestamp:', error)
    }
  }

  const isInvoiceProcessed = (invoiceId: string) => {
    return processedInvoices.some(p => p.invoiceId === invoiceId)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (!zohoConfigured) {
    return (
      <div>
        <div className="mb-6">
          <h2 className="text-gray-900">Zoho Invoice Sync</h2>
          <p className="text-gray-600 mt-1">Automatically update inventory from Zoho Books invoices</p>
        </div>
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <p className="text-gray-600">Zoho Books is not configured</p>
          <p className="text-gray-500 mt-1">Please configure Zoho Books in the Settings tab first</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-gray-900">Zoho Invoice Sync</h2>
        <p className="text-gray-600 mt-1">Automatically update inventory when invoices are created in Zoho Books</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h3 className="text-blue-900 flex items-center gap-2 mb-2">
          <FileText className="w-5 h-5" />
          How it works
        </h3>
        <ul className="text-blue-800 text-sm space-y-1 ml-6 list-disc">
          <li>Your workers create invoices in Zoho Books as usual</li>
          <li>Click "Fetch New Invoices" to retrieve invoices from Zoho Books</li>
          <li>Review the invoices and click "Process" to update inventory</li>
          <li>The system automatically reduces container quantities based on invoice line items</li>
          <li>Item names in Zoho must match the format: "Perfume Name - XXXML" (e.g., "Rose Elegance - 100ML")</li>
        </ul>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={fetchInvoices}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <Download className={`w-5 h-5 ${loading ? 'animate-pulse' : ''}`} />
          {loading ? 'Fetching...' : 'Fetch New Invoices'}
        </button>
        {invoices.length > 0 && (
          <button
            onClick={updateSyncTimestamp}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Mark All as Reviewed
          </button>
        )}
      </div>

      {/* New Invoices */}
      {invoices.length > 0 && (
        <div className="mb-8">
          <h3 className="text-gray-900 mb-4">New Invoices from Zoho Books</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-gray-700">Invoice #</th>
                  <th className="text-left py-3 px-4 text-gray-700">Customer</th>
                  <th className="text-left py-3 px-4 text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 text-gray-700">Total</th>
                  <th className="text-left py-3 px-4 text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => {
                  const alreadyProcessed = isInvoiceProcessed(invoice.invoice_id)
                  return (
                    <tr key={invoice.invoice_id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">{invoice.invoice_number}</td>
                      <td className="py-3 px-4 text-gray-900">{invoice.customer_name}</td>
                      <td className="py-3 px-4 text-gray-600">{formatDate(invoice.date)}</td>
                      <td className="py-3 px-4 text-gray-900">${invoice.total}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs ${
                          invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                          invoice.status === 'sent' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {invoice.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {alreadyProcessed ? (
                          <span className="flex items-center gap-1 text-green-600">
                            <CheckCircle className="w-5 h-5" />
                            Processed
                          </span>
                        ) : (
                          <button
                            onClick={() => processInvoice(invoice.invoice_id)}
                            disabled={processing === invoice.invoice_id}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                          >
                            {processing === invoice.invoice_id ? 'Processing...' : 'Process Invoice'}
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Processed Invoices History */}
      <div>
        <h3 className="text-gray-900 mb-4">Processed Invoices</h3>
        {processedInvoices.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No processed invoices yet</p>
            <p className="text-gray-500 mt-1">Processed invoices will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {processedInvoices.map((processed) => (
              <div key={processed.invoiceId} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="text-gray-900">Invoice #{processed.invoiceNumber}</h4>
                    <p className="text-gray-600 text-sm">
                      Processed on {formatDate(processed.processedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {processed.errors.length > 0 ? (
                      <span className="flex items-center gap-1 text-yellow-600">
                        <AlertCircle className="w-5 h-5" />
                        With Warnings
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-green-600">
                        <CheckCircle className="w-5 h-5" />
                        Success
                      </span>
                    )}
                  </div>
                </div>

                {processed.updatedContainers.length > 0 && (
                  <div className="mb-3">
                    <p className="text-gray-700 mb-2">Updated Containers:</p>
                    <div className="bg-green-50 border border-green-200 rounded p-3 space-y-1">
                      {processed.updatedContainers.map((container, idx) => (
                        <div key={idx} className="text-green-800 text-sm">
                          • {container.perfumeName} - {container.sizeML}ML: Sold {container.soldQuantity}, 
                          Remaining {container.remainingQuantity}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {processed.errors.length > 0 && (
                  <div>
                    <p className="text-gray-700 mb-2">Errors/Warnings:</p>
                    <div className="bg-yellow-50 border border-yellow-200 rounded p-3 space-y-1">
                      {processed.errors.map((error, idx) => (
                        <div key={idx} className="text-yellow-800 text-sm">
                          • {error.item}: {error.error}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
