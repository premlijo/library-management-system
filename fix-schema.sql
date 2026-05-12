-- Fix the users table to match the application's expectations
-- Run this in Supabase SQL Editor

-- Drop the existing users table and recreate with correct schema
DROP TABLE IF EXISTS "borrowed_records";
DROP TABLE IF EXISTS "users";

-- Create users table with correct column names
CREATE TABLE "users" (
  "id" SERIAL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT UNIQUE NOT NULL,
  "password" TEXT NOT NULL,
  "role" "Role" DEFAULT 'USER',
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Recreate borrowed_records table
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

-- Insert sample users
INSERT INTO "users" ("name", "email", "password", "role") VALUES
  ('Admin User', 'admin@library.com', '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga', 'ADMIN'),
  ('Test User', 'user@library.com', '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga', 'USER'),
  ('Prem Lijo', 'premlijo1998@gmail.com', '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga', 'USER'),
  ('Prem Lijo 27', 'premlijo27@gmail.com', '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga', 'USER');
