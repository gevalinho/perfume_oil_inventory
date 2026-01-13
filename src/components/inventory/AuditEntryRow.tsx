import React, { useState, useEffect } from 'react'
import { ChevronDown, ChevronUp, CheckCircle, AlertCircle, Package, Calculator } from 'lucide-react'

interface AuditEntry {
  productId: string
  productName: string
  productSku: string
  location: 'warehouse' | 'store' | 'lab' | 'lekki'
  systemQty: number
  countedQty: number | null
  fullContainers?: number
  containerSize?: number
  partialQty?: number
  variance: number
  status: 'pending' | 'counted' | 'variance'
  notes?: string
}

interface AuditEntryRowProps {
  entry: AuditEntry
  productUnit: string
  onUpdate: (updatedEntry: Partial<AuditEntry>) => void
  disabled?: boolean
}

export function AuditEntryRow({ entry, productUnit, onUpdate, disabled = false }: AuditEntryRowProps) {
  const [expanded, setExpanded] = useState(false)
  const [fullContainers, setFullContainers] = useState(entry.fullContainers || 0)
  const [containerSize, setContainerSize] = useState(entry.containerSize || 25)
  const [partialQty, setPartialQty] = useState(entry.partialQty || 0)
  
  // Calculator mode
  const [calculatorMode, setCalculatorMode] = useState(false)
  const [calculatorInput, setCalculatorInput] = useState('')
  const [calculatorResult, setCalculatorResult] = useState<number | null>(null)
  const [calculatorError, setCalculatorError] = useState(false)

  // Auto-calculate total when container values change
  useEffect(() => {
    if (productUnit === 'KG' && expanded) {
      const total = (fullContainers * containerSize) + partialQty
      onUpdate({
        countedQty: total,
        fullContainers,
        containerSize,
        partialQty
      })
    }
  }, [fullContainers, containerSize, partialQty, expanded])

  const handleDirectInput = (value: number) => {
    onUpdate({ countedQty: value })
  }

  const handleToggleExpanded = () => {
    setExpanded(!expanded)
    if (!expanded && productUnit === 'KG') {
      // When expanding, initialize with current counted qty if available
      if (entry.countedQty !== null && entry.countedQty > 0) {
        // Try to guess container breakdown
        const fullCount = Math.floor(entry.countedQty / containerSize)
        const partial = entry.countedQty - (fullCount * containerSize)
        setFullContainers(fullCount)
        setPartialQty(partial)
      }
    }
  }

  const handleCalculatorInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCalculatorInput(e.target.value)
    setCalculatorError(false)
    setCalculatorResult(null)
  }

  const handleCalculatorSubmit = () => {
    try {
      const result = eval(calculatorInput)
      if (typeof result === 'number') {
        setCalculatorResult(result)
        onUpdate({ countedQty: result })
      } else {
        setCalculatorError(true)
      }
    } catch (error) {
      setCalculatorError(true)
    }
  }

  // Calculator mode - real-time evaluation
  useEffect(() => {
    if (calculatorInput.trim() === '') {
      setCalculatorResult(null)
      setCalculatorError(false)
      return
    }

    try {
      // Safe evaluation using Function constructor (better than eval)
      const safeEval = (expr: string) => {
        // Only allow numbers, operators, parentheses, and decimal points
        if (!/^[0-9+\-*/(). ]+$/.test(expr)) {
          throw new Error('Invalid characters')
        }
        return Function(`'use strict'; return (${expr})`)()
      }

      const result = safeEval(calculatorInput)
      if (typeof result === 'number' && !isNaN(result)) {
        setCalculatorResult(result)
        setCalculatorError(false)
      } else {
        setCalculatorError(true)
        setCalculatorResult(null)
      }
    } catch (error) {
      setCalculatorError(true)
      setCalculatorResult(null)
    }
  }, [calculatorInput])

  return (
    <>
      <tr className="hover:bg-gray-50">
        <td className="px-6 py-4">
          <div className="flex items-center gap-2">
            {productUnit === 'KG' && (
              <button
                onClick={handleToggleExpanded}
                className="p-1 hover:bg-gray-200 rounded"
                title="Expand for container breakdown"
              >
                {expanded ? (
                  <ChevronUp className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                )}
              </button>
            )}
            <p className="font-medium text-gray-900">{entry.productName}</p>
          </div>
        </td>
        <td className="px-6 py-4 text-gray-600">{entry.productSku}</td>
        <td className="px-6 py-4 text-right text-gray-900">
          {entry.systemQty} {productUnit}
        </td>
        <td className="px-6 py-4">
          {!calculatorMode ? (
            // Normal number input mode
            <div className="flex items-center justify-end gap-2">
              <input
                type="number"
                step="0.01"
                value={entry.countedQty ?? ''}
                onChange={(e) => handleDirectInput(parseFloat(e.target.value) || 0)}
                onFocus={() => !disabled && setCalculatorMode(true)}
                placeholder="Click to count"
                className="w-32 px-3 py-2 text-right border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent hover:border-green-400 transition-colors"
                disabled={disabled || (expanded && productUnit === 'KG')}
              />
              <span className="text-sm text-gray-500 w-12">{productUnit}</span>
            </div>
          ) : (
            // Excel-style calculator mode (FAST!)
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <input
                    type="text"
                    value={calculatorInput}
                    onChange={handleCalculatorInput}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && calculatorResult !== null) {
                        onUpdate({ countedQty: calculatorResult })
                        setCalculatorMode(false)
                        setCalculatorInput('')
                      }
                      if (e.key === 'Escape') {
                        setCalculatorMode(false)
                        setCalculatorInput('')
                      }
                    }}
                    onBlur={() => {
                      if (calculatorResult !== null) {
                        onUpdate({ countedQty: calculatorResult })
                      }
                      setTimeout(() => {
                        setCalculatorMode(false)
                        setCalculatorInput('')
                      }, 200)
                    }}
                    placeholder="25*2+0.05"
                    autoFocus
                    className={`w-40 px-3 py-2 text-right border-2 rounded-lg font-mono ${
                      calculatorError 
                        ? 'border-red-500 bg-red-50' 
                        : calculatorResult !== null
                        ? 'border-green-500 bg-green-50'
                        : 'border-blue-500 bg-blue-50'
                    } focus:outline-none`}
                    disabled={disabled}
                  />
                  <Calculator className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm text-gray-500 w-12">{productUnit}</span>
              </div>
              
              {/* Live result preview */}
              {calculatorResult !== null && !calculatorError && (
                <div className="flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  <span className="text-xs text-green-600 font-medium">
                    = {calculatorResult.toFixed(2)} {productUnit}
                  </span>
                  <CheckCircle className="w-3 h-3 text-green-600" />
                </div>
              )}
              
              {calculatorError && (
                <span className="text-xs text-red-600">Invalid formula</span>
              )}
              
              <div className="text-[10px] text-gray-400">
                Type: 25*2+0.05 • Enter to save
              </div>
            </div>
          )}
        </td>
        <td className="px-6 py-4 text-right">
          {entry.countedQty !== null && entry.variance !== null && !isNaN(entry.variance) && (
            <span className={`font-medium ${
              entry.variance > 0 ? 'text-green-600' :
              entry.variance < 0 ? 'text-red-600' :
              'text-gray-600'
            }`}>
              {entry.variance > 0 && '+'}
              {entry.variance.toFixed(2)}
            </span>
          )}
        </td>
        <td className="px-6 py-4">
          <div className="flex justify-center">
            {entry.status === 'pending' && (
              <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                Pending
              </span>
            )}
            {entry.status === 'counted' && (
              <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Match
              </span>
            )}
            {entry.status === 'variance' && (
              <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded-full flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Variance
              </span>
            )}
          </div>
        </td>
      </tr>

      {/* Expanded Container Breakdown (for KG products only) */}
      {expanded && productUnit === 'KG' && (
        <tr className="bg-blue-50">
          <td colSpan={6} className="px-6 py-4">
            <div className="ml-10 space-y-4">
              <div className="flex items-center gap-1 text-sm text-blue-800 mb-3">
                <Package className="w-4 h-4" />
                <span className="font-medium">Container Breakdown</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Full Containers */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Full Containers
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={fullContainers}
                    onChange={(e) => setFullContainers(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={disabled}
                    placeholder="0"
                  />
                </div>

                {/* Container Size */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    × Container Size (KG)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={containerSize}
                    onChange={(e) => setContainerSize(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={disabled}
                    placeholder="25"
                  />
                </div>

                {/* Partial Amount */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    + Partial Container (KG)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={partialQty}
                    onChange={(e) => setPartialQty(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={disabled}
                    placeholder="0.05"
                  />
                </div>
              </div>

              {/* Calculation Summary */}
              <div className="bg-white border border-blue-200 rounded-lg p-3 mt-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Calculation:</span>
                  <span className="font-mono text-gray-900">
                    ({fullContainers} × {containerSize}) + {partialQty} = <strong className="text-blue-600">{((fullContainers * containerSize) + partialQty).toFixed(2)} KG</strong>
                  </span>
                </div>
              </div>

              <div className="text-xs text-gray-500 mt-2">
                💡 <strong>Example:</strong> 2 full 25kg containers + 0.05kg partial = 50.05kg total
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}