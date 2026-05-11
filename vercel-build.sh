#!/bin/bash

# Vercel build script for Library Management System
echo "🚀 Starting Vercel build process..."

# Install dependencies
echo "📦 Installing server dependencies..."
cd server
npm install

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate

# Install client dependencies and build
echo "📦 Installing client dependencies..."
cd ../client
npm install

echo "🏗️ Building client..."
npm run build

echo "✅ Build completed successfully!"
