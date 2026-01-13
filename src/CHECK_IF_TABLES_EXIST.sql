-- Check if products, locations, sales, stock_levels tables exist
-- These might have UUID columns causing the constraint issue

-- List all tables in public schema
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name NOT LIKE 'pg_%'
ORDER BY table_name;

-- Check structure of products table if it exists
SELECT 
  table_name,
  column_name,
  data_type,
  udt_name
FROM information_schema.columns
WHERE table_name = 'products'
ORDER BY ordinal_position;

-- Check structure of locations table if it exists
SELECT 
  table_name,
  column_name,
  data_type,
  udt_name
FROM information_schema.columns
WHERE table_name = 'locations'
ORDER BY ordinal_position;
