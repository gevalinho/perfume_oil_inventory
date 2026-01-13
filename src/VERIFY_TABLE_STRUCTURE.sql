-- ============================================================================
-- VERIFY TABLE STRUCTURE
-- ============================================================================
-- Run this to see the actual column types in the database

SELECT 
  table_name,
  column_name, 
  data_type,
  udt_name,
  is_nullable
FROM information_schema.columns 
WHERE table_name IN ('zoho_product_mapping', 'zoho_sync_log')
ORDER BY table_name, ordinal_position;
