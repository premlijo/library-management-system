const { PrismaClient } = require('@prisma/client');

// Force the correct DATABASE_URL
const DATABASE_URL = "postgres://e2314afe72a31879792719a6c7b25da6507e935a31522fec26f8560ab02e761f:sk_T5DExeTGubjz8pAu_CH8g@db.prisma.io:5432/postgres?sslmode=require&connection_limit=10&pool_timeout=10&connect_timeout=60";

console.log('DATABASE_URL in api/database.js:', DATABASE_URL);

let prisma;

// Create singleton instance for serverless
if (!prisma) {
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: DATABASE_URL,
      },
    },
    log: ['error'],
  });
}

module.exports = prisma;
