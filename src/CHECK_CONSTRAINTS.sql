-- Check for any foreign key constraints or triggers causing UUID issues

-- 1. Check all constraints on zoho_product_mapping
SELECT 
  conname AS constraint_name,
  contype AS constraint_type,
  pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conrelid = 'zoho_product_mapping'::regclass;

-- 2. Check if products or locations tables exist with UUID columns
SELECT 
  table_name,
  column_name,
  data_type
FROM information_schema.columns
WHERE table_name IN ('products', 'locations', 'stock_levels', 'sales')
  AND column_name IN ('id', 'product_id', 'location_id')
ORDER BY table_name, column_name;

-- 3. Check for any triggers on zoho_product_mapping
SELECT 
  trigger_name,
  event_manipulation,
  action_statement
FROM information_schema.triggers
WHERE event_object_table = 'zoho_product_mapping';
