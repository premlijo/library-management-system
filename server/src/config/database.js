const { PrismaClient } = require('@prisma/client');

// Debug environment variables
console.log('DATABASE_URL in database.js:', process.env.DATABASE_URL);

// Force the correct DATABASE_URL
const correctDatabaseUrl = "postgres://e2314afe72a31879792719a6c7b25da6507e935a31522fec26f8560ab02e761f:sk_T5DExeTGubjz8pAu_CH8g@db.prisma.io:5432/postgres?sslmode=require&connection_limit=10&pool_timeout=10&connect_timeout=60";

let prisma;

if (process.env.NODE_ENV === 'production') {
  // In serverless, create a singleton instance
  if (!prisma) {
    prisma = new PrismaClient({
      datasources: {
        db: {
          url: correctDatabaseUrl,
        },
      },
      log: ['error'],
    });
  }
} else {
  // In development, create new instance
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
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
