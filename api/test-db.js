const { PrismaClient } = require('@prisma/client');

// Test database connection
async function testConnection() {
  const DATABASE_URL = "postgres://e2314afe72a31879792719a6c7b25da6507e935a31522fec26f8560ab02e761f:sk_T5DExeTGubjz8pAu_CH8g@db.prisma.io:5432/postgres?sslmode=require&connection_limit=10&pool_timeout=10&connect_timeout=60";
  
  console.log('Testing database connection...');
  console.log('DATABASE_URL:', DATABASE_URL);
  
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: DATABASE_URL,
      },
    },
    log: ['error', 'info', 'warn'],
  });

  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully!');
    
    // Test a simple query
    const userCount = await prisma.user.count();
    console.log('📊 User count:', userCount);
    
    await prisma.$disconnect();
    console.log('✅ Database disconnected successfully!');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('Error details:', error);
  }
}

testConnection();
