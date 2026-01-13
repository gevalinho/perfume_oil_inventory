import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js@2'
import * as kv from './kv_store.tsx'
import { inventoryApp } from './inventory-api.tsx'
import zohoIntegration from './zoho-integration.tsx'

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
// NEW INVENTORY MANAGEMENT API (V7.0)
// Mount all inventory routes under /make-server-a1b58019/api
// ============================================================================
app.route('/make-server-a1b58019/api', inventoryApp)

// ============================================================================
// ZOHO BOOKS INTEGRATION
// Mount Zoho integration routes under /make-server-a1b58019/zoho
// ============================================================================
app.route('/make-server-a1b58019/zoho', zohoIntegration)

console.log('✅ Routes mounted at /make-server-a1b58019/api')
console.log('✅ Zoho routes mounted at /make-server-a1b58019/zoho')

Deno.serve(app.fetch)