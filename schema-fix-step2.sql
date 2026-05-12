-- Step 2: Insert sample books if books table is empty
-- Run this after Step 1

INSERT INTO books (title, author, isbn, genre, description, totalCopies, availableCopies)
SELECT 
  'The Great Gatsby', 
  'F. Scott Fitzgerald', 
  '978-0-7432-7356-5', 
  'Classic', 
  'A novel set in the Jazz Age', 
  3, 
  3
WHERE NOT EXISTS (SELECT 1 FROM books LIMIT 1);

INSERT INTO books (title, author, isbn, genre, description, totalCopies, availableCopies)
SELECT 
  '1984', 
  'George Orwell', 
  '978-0-452-28423-4', 
  'Dystopian', 
  'A novel about totalitarian regime', 
  5, 
  5
WHERE (SELECT COUNT(*) FROM books) = 1;

INSERT INTO books (title, author, isbn, genre, description, totalCopies, availableCopies)
SELECT 
  'To Kill a Mockingbird', 
  'Harper Lee', 
  '978-0-06-112008-4', 
  'Fiction', 
  'A novel about racial injustice', 
  4, 
  4
WHERE (SELECT COUNT(*) FROM books) = 2;
