-- Complete schema fix to match Prisma models
-- Run this in Supabase SQL Editor

-- Drop and recreate all tables with correct schema
DROP TABLE IF EXISTS "borrowed_records";
DROP TABLE IF EXISTS "books";
DROP TABLE IF EXISTS "users";

-- Create enum types
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');
CREATE TYPE "BorrowStatus" AS ENUM ('BORROWED', 'RETURNED', 'OVERDUE');

-- Create users table
CREATE TABLE "users" (
  "id" SERIAL PRIMARY KEY,
  "email" TEXT UNIQUE NOT NULL,
  "password" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "role" "Role" DEFAULT 'USER',
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create books table with genre column
CREATE TABLE "books" (
  "id" SERIAL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "author" TEXT NOT NULL,
  "isbn" TEXT UNIQUE,
  "genre" TEXT,
  "description" TEXT,
  "totalCopies" INTEGER DEFAULT 1,
  "availableCopies" INTEGER DEFAULT 1,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create borrowed_records table with borrowedAt column
CREATE TABLE "borrowed_records" (
  "id" SERIAL PRIMARY KEY,
  "userId" INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "bookId" INTEGER NOT NULL REFERENCES "books"("id") ON DELETE CASCADE,
  "borrowedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "dueDate" TIMESTAMP NOT NULL,
  "returnedAt" TIMESTAMP,
  "status" "BorrowStatus" DEFAULT 'BORROWED',
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample users
INSERT INTO "users" ("name", "email", "password", "role") VALUES
  ('Admin User', 'admin@library.com', '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga', 'ADMIN'),
  ('Test User', 'user@library.com', '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga', 'USER'),
  ('Prem Lijo', 'premlijo1998@gmail.com', '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga', 'USER'),
  ('Prem Lijo 27', 'premlijo27@gmail.com', '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga', 'USER');

-- Insert sample books
INSERT INTO "books" ("title", "author", "isbn", "genre", "description", "totalCopies", "availableCopies") VALUES
  ('The Great Gatsby', 'F. Scott Fitzgerald', '978-0-7432-7356-5', 'Classic', 'A novel set in the Jazz Age', 3, 3),
  ('1984', 'George Orwell', '978-0-452-28423-4', 'Dystopian', 'A novel about totalitarian regime', 5, 5),
  ('To Kill a Mockingbird', 'Harper Lee', '978-0-06-112008-4', 'Fiction', 'A novel about racial injustice', 4, 4),
  ('Clean Code', 'Robert C. Martin', '978-0-13-235088-4', 'Programming', 'A handbook of agile software craftsmanship', 2, 2),
  ('The Pragmatic Programmer', 'David Thomas', '978-0-20-161622-4', 'Programming', 'From journeyman to master', 3, 3);
