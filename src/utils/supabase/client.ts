import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from './info'

const supabaseUrl = `https://${projectId}.supabase.co`
const supabaseAnonKey = publicAnonKey

// Singleton pattern - only create one instance
let supabaseInstance: ReturnType<typeof createClient> | null = null

function getSupabaseClient() {
  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        storageKey: 'perfume-inventory-auth', // Unique key to avoid conflicts
      },
      realtime: {
        params: {
          eventsPerSecond: 10
        }
      }
    })
    console.log('✅ Supabase client initialized')
  }
  return supabaseInstance
}

export const supabase = getSupabaseClient()

// Database types (auto-generated structure)
export interface Database {
  public: {
    Tables: {
      locations: {
        Row: {
          id: string
          code: string
          name: string
          description: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['locations']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['locations']['Insert']>
      }
      categories: {
        Row: {
          id: string
          code: string
          name: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['categories']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['categories']['Insert']>
      }
      products: {
        Row: {
          id: string
          name: string
          sku: string | null
          barcode: string | null
          category_id: string | null
          unit: 'KG' | 'PIECES'
          wac: number
          reorder_level: number
          gender: string | null
          is_active: boolean
          created_at: string
          updated_at: string
          created_by: string | null
        }
        Insert: Omit<Database['public']['Tables']['products']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['products']['Insert']>
      }
      inventory: {
        Row: {
          id: string
          product_id: string
          location_id: string
          quantity: number
          updated_at: string
          updated_by: string | null
        }
        Insert: Omit<Database['public']['Tables']['inventory']['Row'], 'id' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['inventory']['Insert']>
      }
      purchases: {
        Row: {
          id: string
          product_id: string | null
          location_id: string | null
          quantity: number
          unit_cost: number
          total_cost: number
          supplier: string | null
          purchase_date: string
          reference_number: string | null
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['purchases']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['purchases']['Insert']>
      }
      sales: {
        Row: {
          id: string
          product_id: string | null
          location_id: string | null
          quantity: number
          unit_price: number
          total_price: number
          customer: string | null
          sale_date: string
          reference_number: string | null
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['sales']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['sales']['Insert']>
      }
      transfers: {
        Row: {
          id: string
          product_id: string | null
          from_location_id: string | null
          to_location_id: string | null
          quantity: number
          transfer_date: string
          reference_number: string | null
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['transfers']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['transfers']['Insert']>
      }
      dispensing: {
        Row: {
          id: string
          product_id: string | null
          location_id: string | null
          quantity: number
          purpose: string | null
          dispensed_date: string
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['dispensing']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['dispensing']['Insert']>
      }
      audits: {
        Row: {
          id: string
          location_id: string | null
          audit_date: string
          status: 'in_progress' | 'completed'
          total_variance: number
          notes: string | null
          created_by: string | null
          created_at: string
          completed_at: string | null
        }
        Insert: Omit<Database['public']['Tables']['audits']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['audits']['Insert']>
      }
      audit_items: {
        Row: {
          id: string
          audit_id: string
          product_id: string | null
          system_count: number
          physical_count: number
          variance: number
          notes: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['audit_items']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['audit_items']['Insert']>
      }
    }
    Views: {
      products_with_inventory: {
        Row: {
          id: string
          name: string
          sku: string | null
          barcode: string | null
          unit: 'KG' | 'PIECES'
          wac: number
          reorder_level: number
          gender: string | null
          category_name: string | null
          category_id: string | null
          total_stock: number
          total_value: number
          warehouse: number
          store: number
          lab: number
          lekki: number
          status: string
          created_at: string
          updated_at: string
        }
      }
      purchases_detailed: {
        Row: {
          id: string
          purchase_date: string
          quantity: number
          unit_cost: number
          total_cost: number
          supplier: string | null
          reference_number: string | null
          notes: string | null
          created_by: string | null
          created_at: string
          product_name: string | null
          product_unit: string | null
          product_id: string | null
          location_name: string | null
          location_id: string | null
        }
      }
      sales_detailed: {
        Row: {
          id: string
          sale_date: string
          quantity: number
          unit_price: number
          total_price: number
          customer: string | null
          reference_number: string | null
          notes: string | null
          created_by: string | null
          created_at: string
          product_name: string | null
          product_unit: string | null
          product_id: string | null
          location_name: string | null
          location_id: string | null
        }
      }
      transfers_detailed: {
        Row: {
          id: string
          transfer_date: string
          quantity: number
          reference_number: string | null
          notes: string | null
          created_by: string | null
          created_at: string
          product_name: string | null
          product_unit: string | null
          product_id: string | null
          from_location_name: string | null
          from_location_id: string | null
          to_location_name: string | null
          to_location_id: string | null
        }
      }
    }
  }
}