# Database Setup Guide

## Supabase Setup

### 1. Create Supabase Project
1. Go to https://supabase.com
2. Sign up/login
3. Create new project
4. Choose region closest to your users
5. Save the database password

### 2. Get Connection String
In Supabase Dashboard:
1. Go to Project Settings → Database
2. Find "Connection string" section
3. Copy the URI format connection string
4. Replace `[YOUR-PASSWORD]` with your actual password

### 3. Update Vercel
1. Go to https://vercel.com/dashboard
2. Select your project
3. Go to Settings → Environment Variables
4. Update `DATABASE_URL` with Supabase connection string
5. Redeploy

### 4. Initialize Database Schema
After deployment, run these commands locally to set up the database:

```bash
# 1. Update your local .env file with Supabase URL
cd server

# 2. Install dependencies
npm install

# 3. Run Prisma migrations
npx prisma migrate deploy

# 4. Seed the database (optional)
npm run seed
```

Or use the SQL Editor in Supabase Dashboard to run the schema directly.

### 5. Verify Connection
Test the connection by:
1. Visiting your deployed app
2. Trying to register a new user
3. Checking Supabase Table Editor to see if data was created

## Troubleshooting

### Connection Pooling
If you get "too many connections" errors, use Supabase's connection pooler:
- Port: 6543 (instead of 5432)
- Add `?pgbouncer=true` to connection string

### Prisma Client Generation
Make sure Prisma client is generated during build:
- The `api/package.json` has `postinstall` script
- Vercel should run this automatically

## Current Status

✅ Code switched to use real server routes
✅ Ready for Supabase database connection
⏳ Waiting for DATABASE_URL update in Vercel
