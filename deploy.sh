#!/bin/bash

echo "🚀 Library Management System Deployment Script"

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Build frontend
echo "📦 Building frontend..."
cd client
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Frontend build failed"
    exit 1
fi
cd ..

echo "✅ Frontend build successful"

# Git operations
echo "📤 Preparing for deployment..."
git add .
git commit -m "Deployment: $(date)"
git push origin master

echo "🎉 Ready for deployment to Vercel!"
echo ""
echo "Next steps:"
echo "1. Go to https://vercel.com"
echo "2. Import your GitHub repository"
echo "3. Add environment variables:"
echo "   - DATABASE_URL: Your PostgreSQL connection string"
echo "   - JWT_SECRET: Your JWT secret key"
echo "4. Click Deploy"
echo ""
echo "📝 Don't forget to run database migrations after deployment!"
