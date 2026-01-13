import React, { useState, useEffect } from 'react'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import { History, ArrowRight, ShoppingCart } from 'lucide-react'

interface Transaction {
  id: string
  type: string
  // Dispense transaction fields
  bulkId?: string
  bulkName?: string
  numberOfContainers?: number
  amountKg?: number
  // Sale transaction fields
  source?: string
  invoiceId?: string
  invoiceNumber?: string
  customerName?: string
  quantity?: number
  // Common fields
  perfumeName: string
  sizeML: number
  timestamp: string
}

export function TransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'dispense' | 'sale'>('all')

  useEffect(() => {
    fetchTransactions()
  }, [])

  const fetchTransactions = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/transactions`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const result = await response.json()
      if (result.success) {
        setTransactions(result.data)
      } else {
        console.error('Error fetching transactions:', result.error)
      }
    } catch (error) {
      console.error('Error fetching transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const filteredTransactions = transactions.filter(t => {
    if (filter === 'all') return true
    return t.type === filter
  })

  if (loading) {
    return <div className="text-center py-8 text-gray-600">Loading...</div>
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-gray-900">Transaction History</h2>
        <p className="text-gray-600 mt-1">Track all dispensing and sales activities</p>
      </div>

      {/* Filter buttons */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'all' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          All Transactions
        </button>
        <button
          onClick={() => setFilter('dispense')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'dispense' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Dispense Only
        </button>
        <button
          onClick={() => setFilter('sale')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'sale' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Sales Only
        </button>
      </div>

      {filteredTransactions.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <History className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No transactions yet</p>
          <p className="text-gray-500 mt-1">Transactions will appear here</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-gray-700">Date & Time</th>
                <th className="text-left py-3 px-4 text-gray-700">Type</th>
                <th className="text-left py-3 px-4 text-gray-700">Details</th>
                <th className="text-left py-3 px-4 text-gray-700">Product</th>
                <th className="text-left py-3 px-4 text-gray-700">Size</th>
                <th className="text-left py-3 px-4 text-gray-700">Quantity</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-900">{formatDate(transaction.timestamp)}</td>
                  <td className="py-3 px-4">
                    {transaction.type === 'dispense' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                        <ArrowRight className="w-3 h-3" />
                        Dispense
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                        <ShoppingCart className="w-3 h-3" />
                        Sale
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-gray-900">
                    {transaction.type === 'dispense' ? (
                      <div>
                        <div>From: {transaction.bulkName}</div>
                        {transaction.amountKg && (
                          <div className="text-gray-600 text-sm">Used {transaction.amountKg.toFixed(3)} KG</div>
                        )}
                      </div>
                    ) : (
                      <div>
                        <div>Invoice: {transaction.invoiceNumber}</div>
                        <div className="text-gray-600 text-sm">Customer: {transaction.customerName}</div>
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-gray-900">{transaction.perfumeName}</td>
                  <td className="py-3 px-4 text-gray-600">{transaction.sizeML} ML</td>
                  <td className="py-3 px-4 text-gray-900">
                    {transaction.type === 'dispense' 
                      ? `+${transaction.numberOfContainers} units` 
                      : `-${transaction.quantity} units`
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}