-- Check if both borrowedat and borrowedAt exist
SELECT column_name
FROM information_schema.columns 
WHERE table_name = 'borrowed_records' 
AND column_name ILIKE 'borrowed%';
