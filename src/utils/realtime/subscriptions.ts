/**
 * Real-time Subscriptions using Postgres Real-time
 * TRUE real-time updates via WebSocket (no polling!)
 */

import { supabase } from '../supabase/client'
import { RealtimeChannel } from '@supabase/supabase-js'

type SubscriptionCallback = (payload: any) => void

class RealtimeSubscriptionManager {
  private channels: Map<string, RealtimeChannel> = new Map()
  private callbacks: Map<string, SubscriptionCallback[]> = new Map()

  /**
   * Subscribe to product changes
   */
  subscribeToProducts(callback: SubscriptionCallback) {
    return this.subscribe('products', 'products', callback)
  }

  /**
   * Subscribe to purchase changes
   */
  subscribeToPurchases(callback: SubscriptionCallback) {
    return this.subscribe('purchases', 'purchases', callback)
  }

  /**
   * Subscribe to sales changes
   */
  subscribeToSales(callback: SubscriptionCallback) {
    return this.subscribe('sales', 'sales', callback)
  }

  /**
   * Subscribe to transfer changes
   */
  subscribeToTransfers(callback: SubscriptionCallback) {
    return this.subscribe('transfers', 'transfers', callback)
  }

  /**
   * Subscribe to dispensing changes
   */
  subscribeToDispensing(callback: SubscriptionCallback) {
    return this.subscribe('dispensing', 'dispensing', callback)
  }

  /**
   * Subscribe to inventory changes
   */
  subscribeToInventory(callback: SubscriptionCallback) {
    return this.subscribe('inventory', 'inventory', callback)
  }

  /**
   * Subscribe to audit changes
   */
  subscribeToAudits(callback: SubscriptionCallback) {
    return this.subscribe('audits', 'audits', callback)
  }

  /**
   * Generic subscribe method
   */
  private subscribe(
    channelName: string,
    table: string,
    callback: SubscriptionCallback
  ): () => void {
    // Store callback
    if (!this.callbacks.has(channelName)) {
      this.callbacks.set(channelName, [])
    }
    this.callbacks.get(channelName)!.push(callback)

    // Create channel if it doesn't exist
    if (!this.channels.has(channelName)) {
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: '*', // Listen to INSERT, UPDATE, DELETE
            schema: 'public',
            table: table
          },
          (payload) => {
            console.log(`🔔 Real-time update on ${table}:`, payload)
            
            // Notify all callbacks for this channel
            const callbacks = this.callbacks.get(channelName) || []
            callbacks.forEach(cb => cb(payload))
          }
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            console.log(`✅ Subscribed to ${table} real-time updates`)
          } else if (status === 'CHANNEL_ERROR') {
            console.error(`❌ Error subscribing to ${table}`)
          } else if (status === 'TIMED_OUT') {
            console.warn(`⏱️ Subscription to ${table} timed out, retrying...`)
          }
        })

      this.channels.set(channelName, channel)
    }

    // Return unsubscribe function
    return () => {
      const callbacks = this.callbacks.get(channelName) || []
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }

      // If no more callbacks, unsubscribe channel
      if (callbacks.length === 0) {
        const channel = this.channels.get(channelName)
        if (channel) {
          supabase.removeChannel(channel)
          this.channels.delete(channelName)
          console.log(`⏹️ Unsubscribed from ${table}`)
        }
      }
    }
  }

  /**
   * Unsubscribe all channels
   */
  unsubscribeAll() {
    this.channels.forEach((channel, name) => {
      supabase.removeChannel(channel)
      console.log(`⏹️ Unsubscribed from ${name}`)
    })
    this.channels.clear()
    this.callbacks.clear()
  }

  /**
   * Get subscription status
   */
  getStatus(): {
    activeChannels: string[]
    totalCallbacks: number
  } {
    return {
      activeChannels: Array.from(this.channels.keys()),
      totalCallbacks: Array.from(this.callbacks.values()).reduce(
        (sum, cbs) => sum + cbs.length,
        0
      )
    }
  }
}

// Singleton instance
export const realtimeManager = new RealtimeSubscriptionManager()

/**
 * Initialize all real-time subscriptions for the app
 */
export function initializeRealtimeSubscriptions(callbacks?: {
  onProductsChange?: () => void
  onPurchasesChange?: () => void
  onSalesChange?: () => void
  onTransfersChange?: () => void
  onDispensingChange?: () => void
  onInventoryChange?: () => void
  onAuditsChange?: () => void
}) {
  const unsubscribers: (() => void)[] = []

  console.log('🚀 Initializing real-time subscriptions...')

  // If no callbacks provided, use empty object
  if (!callbacks) {
    callbacks = {}
  }

  if (callbacks.onProductsChange) {
    unsubscribers.push(
      realtimeManager.subscribeToProducts(() => {
        console.log('📦 Products changed - refreshing...')
        callbacks!.onProductsChange!()
      })
    )
  }

  if (callbacks.onPurchasesChange) {
    unsubscribers.push(
      realtimeManager.subscribeToPurchases(() => {
        console.log('🛒 Purchases changed - refreshing...')
        callbacks!.onPurchasesChange!()
      })
    )
  }

  if (callbacks.onSalesChange) {
    unsubscribers.push(
      realtimeManager.subscribeToSales(() => {
        console.log('💰 Sales changed - refreshing...')
        callbacks!.onSalesChange!()
      })
    )
  }

  if (callbacks.onTransfersChange) {
    unsubscribers.push(
      realtimeManager.subscribeToTransfers(() => {
        console.log('🔄 Transfers changed - refreshing...')
        callbacks!.onTransfersChange!()
      })
    )
  }

  if (callbacks.onDispensingChange) {
    unsubscribers.push(
      realtimeManager.subscribeToDispensing(() => {
        console.log('💧 Dispensing changed - refreshing...')
        callbacks!.onDispensingChange!()
      })
    )
  }

  if (callbacks.onInventoryChange) {
    unsubscribers.push(
      realtimeManager.subscribeToInventory(() => {
        console.log('📊 Inventory changed - refreshing...')
        callbacks!.onInventoryChange!()
      })
    )
  }

  if (callbacks.onAuditsChange) {
    unsubscribers.push(
      realtimeManager.subscribeToAudits(() => {
        console.log('📋 Audits changed - refreshing...')
        callbacks!.onAuditsChange!()
      })
    )
  }

  console.log('✅ All real-time subscriptions initialized!')
  console.log(`📡 Active channels: ${realtimeManager.getStatus().activeChannels.join(', ')}`)

  // Return cleanup function
  return () => {
    console.log('🛑 Cleaning up real-time subscriptions...')
    unsubscribers.forEach(unsub => unsub())
  }
}

/**
 * Stop all real-time subscriptions
 */
export function stopRealtimeSubscriptions() {
  realtimeManager.unsubscribeAll()
  console.log('⏹️ All real-time subscriptions stopped')
}
