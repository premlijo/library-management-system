-- Check what columns exist in the tables
SELECT 
    table_name,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name IN ('books', 'borrowed_records')
ORDER BY table_name, ordinal_position;
