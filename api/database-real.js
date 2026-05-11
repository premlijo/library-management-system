const { PrismaClient } = require('@prisma/client');

// Use the DATABASE_URL from environment variables (set in Vercel)
// This should be a Supabase connection string with pooling
let prisma;

if (process.env.NODE_ENV === 'production') {
  // In production (Vercel), create a singleton instance
  if (!global.prisma) {
    global.prisma = new PrismaClient({
      log: ['error', 'warn'],
    });
  }
  prisma = global.prisma;
} else {
  // In development, create new instance
  prisma = new PrismaClient({
    log: ['error', 'warn'],
  });
}

module.exports = prisma;
