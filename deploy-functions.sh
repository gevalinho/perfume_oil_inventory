#!/bin/bash
echo "🚀 Deploying Supabase Edge Functions..."

# Set secrets first
echo "Setting secrets..."
supabase secrets set ZOHO_ORGANIZATION_ID="$ZOHO_ORGANIZATION_ID"
supabase secrets set ZOHO_CLIENT_ID="$ZOHO_CLIENT_ID"
supabase secrets set ZOHO_CLIENT_SECRET="$ZOHO_CLIENT_SECRET"
supabase secrets set ZOHO_REFRESH_TOKEN="$ZOHO_REFRESH_TOKEN"
supabase secrets set ZOHO_WEBHOOK_SECRET="$ZOHO_WEBHOOK_SECRET"

# Deploy function
echo "Deploying function..."
supabase functions deploy make-server-a1b58019

echo "✅ Deployment complete!"
echo "View logs: supabase functions logs make-server-a1b58019"
