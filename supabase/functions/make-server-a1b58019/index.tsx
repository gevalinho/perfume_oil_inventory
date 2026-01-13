import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js@2'
import * as kv from './kv_store.tsx'
import { inventoryApp } from './inventory-api.tsx'
import zohoIntegration from './zoho-integration.tsx'
import databaseSetup from './database-setup.tsx'

const app = new Hono()

// Configure CORS with explicit settings
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Zoho-Signature'],
  exposeHeaders: ['Content-Length', 'X-Request-Id'],
  maxAge: 600,
  credentials: true,
}))

app.use('*', logger(console.log))

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

console.log('🚀 Server starting...')
console.log('✅ Inventory API loaded')
console.log('✅ Zoho Books Integration loaded')

// ============================================================================
// DATABASE SETUP & MIGRATION
// Mount database setup routes first (for /migrate-from-localstorage)
// ============================================================================
app.route('/make-server-a1b58019', databaseSetup)

// ============================================================================
// INVENTORY MANAGEMENT API
// Mount inventory routes directly under /make-server-a1b58019
// ============================================================================
app.route('/make-server-a1b58019', inventoryApp)

// ============================================================================
// ZOHO BOOKS INTEGRATION
// Mount Zoho integration routes under /make-server-a1b58019/zoho
// ============================================================================
app.route('/make-server-a1b58019/zoho', zohoIntegration)

console.log('✅ Inventory routes mounted at /make-server-a1b58019')
console.log('✅ Zoho routes mounted at /make-server-a1b58019/zoho')
console.log('✅ Database migration routes mounted at /make-server-a1b58019')

Deno.serve(app.fetch)