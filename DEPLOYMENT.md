# Deployment Instructions

## Option 1: Vercel (Recommended)

### Prerequisites
- Vercel account (free)
- GitHub account

### Steps

1. **Push to GitHub**
   ```bash
   git remote add origin https://github.com/yourusername/library-management-system.git
   git push -u origin master
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect the framework
   - Add environment variables:
     - `DATABASE_URL`: Your PostgreSQL connection string
     - `JWT_SECRET`: Your JWT secret key
   - Click "Deploy"

3. **Database Setup**
   - Use a cloud PostgreSQL service like:
     - [Supabase](https://supabase.com) (free tier)
     - [PlanetScale](https://planetscale.com) (free tier)
     - [Neon](https://neon.tech) (free tier)
   - Update DATABASE_URL in Vercel environment variables
   - Run migrations: `npx prisma migrate deploy`

## Option 2: Netlify + Render

### Frontend (Netlify)
1. Build frontend: `cd client && npm run build`
2. Deploy `client/dist` folder to Netlify
3. Set redirect rules for API calls

### Backend (Render)
1. Deploy server to Render
2. Set environment variables
3. Run database migrations

## Option 3: Heroku

1. Install Heroku CLI
2. Create Heroku app: `heroku create`
3. Add buildpacks: `heroku buildpacks:add heroku/nodejs`
4. Set environment variables
5. Deploy: `git push heroku master`

## Environment Variables Required

```env
DATABASE_URL="your-postgres-connection-string"
JWT_SECRET="your-super-secret-jwt-key"
NODE_ENV="production"
```

## Post-Deployment Checklist

- [ ] Test user registration and login
- [ ] Test book browsing and borrowing
- [ ] Test admin panel functionality
- [ ] Test borrow/return system
- [ ] Verify mobile responsiveness
- [ ] Check all API endpoints

## Default Login Credentials

After deployment, run the seed script or create users manually:

- **Admin**: admin@library.com / admin123
- **User**: john@library.com / user123
