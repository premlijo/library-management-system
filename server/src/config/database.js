const { PrismaClient } = require('@prisma/client');

// Get DATABASE_URL from environment
const databaseUrl = process.env.DATABASE_URL;

// Debug environment variables
console.log('DATABASE_URL in database.js:', databaseUrl ? 'SET' : 'NOT SET');

// If no DATABASE_URL, return null to allow fallback to mock data
if (!databaseUrl) {
  console.log('No DATABASE_URL found, database will not be available');
  module.exports = null;
  return;
}

let prisma;

if (process.env.NODE_ENV === 'production') {
  // In serverless, create a singleton instance
  if (!global.prisma) {
    global.prisma = new PrismaClient({
      datasources: {
        db: {
          url: databaseUrl,
        },
      },
      log: ['error'],
    });
  }
  prisma = global.prisma;
} else {
  // In development, create new instance
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
    log: ['error', 'warn'],
  });
}

// Handle graceful shutdown
process.on('beforeExit', async () => {
  if (prisma) await prisma.$disconnect();
});

process.on('SIGINT', async () => {
  if (prisma) await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  if (prisma) await prisma.$disconnect();
  process.exit(0);
});

module.exports = prisma;
