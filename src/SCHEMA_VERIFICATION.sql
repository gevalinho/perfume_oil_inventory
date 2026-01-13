-- ============================================================================
-- SCHEMA VERIFICATION SCRIPT
-- ============================================================================
-- Run this after creating your database schema to verify everything is correct
-- Copy and paste this into Supabase SQL Editor and click "Run"
-- ============================================================================

-- Check all tables exist
SELECT 
  'Tables Created' as check_type,
  COUNT(*) as count,
  array_agg(tablename ORDER BY tablename) as tables
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename IN (
    'products', 
    'stock_levels', 
    'purchases', 
    'sales', 
    'transfers', 
    'dispensing_records', 
    'audits', 
    'audit_items', 
    'users', 
    'zoho_product_mapping', 
    'zoho_sync_log', 
    'low_stock_alerts'
  );

-- Verify ID column types (should all be TEXT, not UUID)
SELECT 
  table_name,
  column_name,
  data_type,
  CASE 
    WHEN data_type = 'text' THEN '✅ Correct'
    WHEN data_type = 'uuid' THEN '❌ Wrong - should be TEXT'
    ELSE '⚠️ Unexpected type'
  END as status
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('products', 'purchases', 'sales', 'transfers', 'dispensing_records', 'audits')
  AND column_name = 'id'
ORDER BY table_name;

-- Verify foreign key constraints exist
SELECT 
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name,
  '✅ Foreign key exists' as status
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;

-- Verify indexes exist
SELECT 
  schemaname,
  tablename,
  indexname,
  '✅ Index exists' as status
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN (
    'products', 
    'stock_levels', 
    'purchases', 
    'sales', 
    'transfers', 
    'dispensing_records', 
    'audits', 
    'audit_items',
    'zoho_sync_log',
    'low_stock_alerts'
  )
ORDER BY tablename, indexname;

-- Verify RLS is enabled
SELECT 
  tablename,
  rowsecurity,
  CASE 
    WHEN rowsecurity THEN '✅ RLS Enabled'
    ELSE '❌ RLS Not Enabled'
  END as status
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'products', 
    'stock_levels', 
    'purchases', 
    'sales', 
    'transfers', 
    'dispensing_records', 
    'audits', 
    'audit_items', 
    'users',
    'zoho_product_mapping',
    'zoho_sync_log',
    'low_stock_alerts'
  )
ORDER BY tablename;

-- Verify views exist
SELECT 
  table_name,
  '✅ View exists' as status
FROM information_schema.views
WHERE table_schema = 'public'
  AND table_name = 'stock_summary';

-- Summary report
SELECT 
  '🎉 SCHEMA VERIFICATION COMPLETE' as message,
  (SELECT COUNT(*) FROM pg_tables WHERE schemaname = 'public' 
    AND tablename IN ('products', 'stock_levels', 'purchases', 'sales', 'transfers', 
                      'dispensing_records', 'audits', 'audit_items', 'users', 
                      'zoho_product_mapping', 'zoho_sync_log', 'low_stock_alerts')) as tables_count,
  (SELECT COUNT(*) FROM information_schema.views WHERE table_schema = 'public' 
    AND table_name = 'stock_summary') as views_count,
  (SELECT COUNT(*) FROM pg_indexes WHERE schemaname = 'public') as indexes_count;

-- Test a simple insert (will rollback, just testing)
BEGIN;
  INSERT INTO products (id, name, sku, category, unit) 
  VALUES ('test-product-1', 'Test Product', 'TEST-001', 'Niche', 'PIECES');
  
  SELECT '✅ Insert test successful - schema is working!' as test_result;
ROLLBACK;
