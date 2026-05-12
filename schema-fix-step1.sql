-- Step 1: Create missing columns (safer approach)
-- Run this first

-- Add genre column to books table if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'books' AND column_name = 'genre'
    ) THEN
        ALTER TABLE books ADD COLUMN genre TEXT;
    END IF;
END $$;

-- Add borrowedAt column to borrowed_records if it doesn't exist  
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'borrowed_records' AND column_name = 'borrowedAt'
    ) THEN
        ALTER TABLE borrowed_records ADD COLUMN borrowedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
    END IF;
END $$;
