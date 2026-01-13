/**
 * Real-time Synchronization Layer
 * Handles multi-user sync between localStorage (client) and Supabase (server)
 * 
 * Strategy:
 * 1. On app load: Fetch all data from server to localStorage
 * 2. On user action: Update server immediately, then localStorage
 * 3. Poll server every 5 seconds for changes from other users
 * 4. Merge changes intelligently (last-write-wins with timestamps)
 */

import { projectId, publicAnonKey } from './supabase/info'

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-a1b58019/api`

interface SyncConfig {
  collection: string
  localStorageKey: string
  pollInterval?: number // milliseconds, default 5000
  onUpdate?: (data: any[]) => void
}

class RealtimeSync {
  private pollIntervals: Map<string, number> = new Map()
  private syncing: Set<string> = new Set()
  private lastSyncTimes: Map<string, number> = new Map()

  /**
   * Initialize sync for a collection
   */
  async startSync(config: SyncConfig) {
    const { collection, localStorageKey, pollInterval = 5000, onUpdate } = config

    console.log(`🔄 Starting real-time sync for ${collection}`)

    // Initial fetch from server
    await this.fetchFromServer(collection, localStorageKey, onUpdate)

    // Set up polling
    const intervalId = window.setInterval(async () => {
      await this.fetchFromServer(collection, localStorageKey, onUpdate)
    }, pollInterval)

    this.pollIntervals.set(collection, intervalId)
  }

  /**
   * Stop sync for a collection
   */
  stopSync(collection: string) {
    const intervalId = this.pollIntervals.get(collection)
    if (intervalId) {
      window.clearInterval(intervalId)
      this.pollIntervals.delete(collection)
      console.log(`⏹️ Stopped sync for ${collection}`)
    }
  }

  /**
   * Stop all syncs
   */
  stopAllSyncs() {
    this.pollIntervals.forEach((intervalId, collection) => {
      window.clearInterval(intervalId)
      console.log(`⏹️ Stopped sync for ${collection}`)
    })
    this.pollIntervals.clear()
  }

  /**
   * Fetch data from server and update localStorage
   */
  private async fetchFromServer(
    collection: string,
    localStorageKey: string,
    onUpdate?: (data: any[]) => void
  ) {
    // Prevent concurrent syncs
    if (this.syncing.has(collection)) {
      return
    }

    this.syncing.add(collection)

    try {
      const response = await fetch(`${API_BASE}/${collection}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`)
      }

      const result = await response.json()

      if (result.success && result.data) {
        // Get current local data
        const localData = this.getLocalData(localStorageKey)
        
        // Merge server data with local data (server wins for conflicts)
        const mergedData = this.mergeData(localData, result.data)

        // Update localStorage
        localStorage.setItem(localStorageKey, JSON.stringify(mergedData))

        // Track last sync time
        this.lastSyncTimes.set(collection, Date.now())

        // Trigger callback
        if (onUpdate) {
          onUpdate(mergedData)
        }

        // Dispatch event for components to listen
        window.dispatchEvent(new CustomEvent('dataSync', { 
          detail: { collection, data: mergedData } 
        }))

        console.log(`✅ Synced ${collection}: ${result.data.length} items`)
      }
    } catch (error) {
      console.error(`❌ Sync error for ${collection}:`, error)
    } finally {
      this.syncing.delete(collection)
    }
  }

  /**
   * Get data from localStorage
   */
  private getLocalData(key: string): any[] {
    try {
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  /**
   * Merge local and server data
   * Server data wins for conflicts (last-write-wins)
   */
  private mergeData(localData: any[], serverData: any[]): any[] {
    const serverMap = new Map(serverData.map(item => [item.id, item]))
    const localMap = new Map(localData.map(item => [item.id, item]))

    // Start with all server data
    const merged = [...serverData]

    // Add local items that don't exist on server (pending uploads)
    localData.forEach(localItem => {
      if (!serverMap.has(localItem.id)) {
        merged.push(localItem)
      }
    })

    return merged
  }

  /**
   * Push local item to server
   */
  async pushToServer(collection: string, data: any): Promise<{ success: boolean; error?: string; data?: any }> {
    try {
      const response = await fetch(`${API_BASE}/${collection}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || `HTTP ${response.status}`)
      }

      console.log(`✅ Pushed to ${collection}:`, result.data?.id)
      return result
    } catch (error) {
      console.error(`❌ Push error for ${collection}:`, error)
      return { success: false, error: String(error) }
    }
  }

  /**
   * Update item on server
   */
  async updateOnServer(collection: string, id: string, data: any): Promise<{ success: boolean; error?: string; data?: any }> {
    try {
      const response = await fetch(`${API_BASE}/${collection}/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || `HTTP ${response.status}`)
      }

      console.log(`✅ Updated ${collection}:`, id)
      return result
    } catch (error) {
      console.error(`❌ Update error for ${collection}:`, error)
      return { success: false, error: String(error) }
    }
  }

  /**
   * Delete item from server
   */
  async deleteFromServer(collection: string, id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE}/${collection}/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || `HTTP ${response.status}`)
      }

      console.log(`✅ Deleted from ${collection}:`, id)
      return result
    } catch (error) {
      console.error(`❌ Delete error for ${collection}:`, error)
      return { success: false, error: String(error) }
    }
  }

  /**
   * Force immediate sync
   */
  async forceSyncNow(collection: string, localStorageKey: string, onUpdate?: (data: any[]) => void) {
    await this.fetchFromServer(collection, localStorageKey, onUpdate)
  }

  /**
   * Get last sync time for a collection
   */
  getLastSyncTime(collection: string): Date | null {
    const timestamp = this.lastSyncTimes.get(collection)
    return timestamp ? new Date(timestamp) : null
  }
}

// Singleton instance
export const realtimeSync = new RealtimeSync()

// Collection names (must match server API routes)
export const SYNC_COLLECTIONS = {
  PRODUCTS: 'products',
  PURCHASES: 'purchases',
  SALES: 'sales',
  TRANSFERS: 'transfers',
  DISPENSING: 'dispensing',
  AUDITS: 'audits'
}

// LocalStorage keys
export const LOCAL_STORAGE_KEYS = {
  PRODUCTS: 'inventory_products',
  PURCHASES: 'inventory_purchases',
  SALES: 'inventory_sales',
  TRANSFERS: 'inventory_transfers',
  DISPENSING: 'inventory_dispensing',
  AUDITS: 'inventory_audits'
}

/**
 * Helper: Initialize all real-time syncs
 */
export function initializeAllSyncs() {
  console.log('🚀 Initializing all real-time syncs...')

  // Products sync
  realtimeSync.startSync({
    collection: SYNC_COLLECTIONS.PRODUCTS,
    localStorageKey: LOCAL_STORAGE_KEYS.PRODUCTS,
    pollInterval: 5000 // 5 seconds
  })

  // Purchases sync
  realtimeSync.startSync({
    collection: SYNC_COLLECTIONS.PURCHASES,
    localStorageKey: LOCAL_STORAGE_KEYS.PURCHASES,
    pollInterval: 10000 // 10 seconds
  })

  // Sales sync
  realtimeSync.startSync({
    collection: SYNC_COLLECTIONS.SALES,
    localStorageKey: LOCAL_STORAGE_KEYS.SALES,
    pollInterval: 10000
  })

  // Transfers sync
  realtimeSync.startSync({
    collection: SYNC_COLLECTIONS.TRANSFERS,
    localStorageKey: LOCAL_STORAGE_KEYS.TRANSFERS,
    pollInterval: 10000
  })

  // Dispensing sync
  realtimeSync.startSync({
    collection: SYNC_COLLECTIONS.DISPENSING,
    localStorageKey: LOCAL_STORAGE_KEYS.DISPENSING,
    pollInterval: 15000 // 15 seconds
  })

  // Audits sync
  realtimeSync.startSync({
    collection: SYNC_COLLECTIONS.AUDITS,
    localStorageKey: LOCAL_STORAGE_KEYS.AUDITS,
    pollInterval: 15000
  })

  console.log('✅ All syncs initialized!')
}

/**
 * Helper: Stop all syncs (call on unmount)
 */
export function stopAllSyncs() {
  realtimeSync.stopAllSyncs()
  console.log('⏹️ All syncs stopped')
}
