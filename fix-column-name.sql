-- Fix the column name from borrowedat to borrowedAt
ALTER TABLE borrowed_records RENAME COLUMN borrowedat TO borrowedAt;
