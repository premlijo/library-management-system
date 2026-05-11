-- Supabase Schema for Library Management System
-- Run this in Supabase SQL Editor if Prisma migrations don't work

-- Create enum types
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');
CREATE TYPE "BorrowStatus" AS ENUM ('BORROWED', 'RETURNED', 'OVERDUE');

-- Create users table
CREATE TABLE IF NOT EXISTS "users" (
  "id" SERIAL PRIMARY KEY,
  "username" TEXT UNIQUE NOT NULL,
  "email" TEXT UNIQUE NOT NULL,
  "password" TEXT NOT NULL,
  "role" "Role" DEFAULT 'USER',
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create books table
CREATE TABLE IF NOT EXISTS "books" (
  "id" SERIAL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "author" TEXT NOT NULL,
  "isbn" TEXT UNIQUE,
  "description" TEXT,
  "totalCopies" INTEGER DEFAULT 1,
  "availableCopies" INTEGER DEFAULT 1,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create borrowed_records table
CREATE TABLE IF NOT EXISTS "borrowed_records" (
  "id" SERIAL PRIMARY KEY,
  "userId" INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "bookId" INTEGER NOT NULL REFERENCES "books"("id") ON DELETE CASCADE,
  "borrowDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "dueDate" TIMESTAMP NOT NULL,
  "returnDate" TIMESTAMP,
  "status" "BorrowStatus" DEFAULT 'BORROWED',
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample admin user (password: admin123 - hashed with bcrypt)
INSERT INTO "users" ("username", "email", "password", "role") 
VALUES (
  'admin', 
  'admin@library.com', 
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'ADMIN'
)
ON CONFLICT ("email") DO NOTHING;

-- Insert sample books
INSERT INTO "books" ("title", "author", "isbn", "description", "totalCopies", "availableCopies")
VALUES 
  ('The Great Gatsby', 'F. Scott Fitzgerald', '978-0-7432-7356-5', 'A novel set in the Jazz Age.', 3, 3),
  ('1984', 'George Orwell', '978-0-452-28423-4', 'A dystopian novel.', 5, 5),
  ('To Kill a Mockingbird', 'Harper Lee', '978-0-06-112008-4', 'A novel about racial injustice.', 4, 4)
ON CONFLICT ("isbn") DO NOTHING;
