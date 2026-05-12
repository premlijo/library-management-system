-- Check all columns in borrowed_records table
SELECT column_name, data_type
FROM information_schema.columns 
WHERE table_name = 'borrowed_records'
ORDER BY ordinal_position;
