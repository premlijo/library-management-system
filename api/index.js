const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Debug environment variables
console.log('DATABASE_URL loaded:', process.env.DATABASE_URL ? 'SET' : 'NOT SET');
console.log('JWT_SECRET loaded:', process.env.JWT_SECRET ? 'SET' : 'NOT SET');

// Set correct DATABASE_URL before importing routes
process.env.DATABASE_URL = "postgres://e2314afe72a31879792719a6c7b25da6507e935a31522fec26f8560ab02e761f:sk_T5DExeTGubjz8pAu_CH8g@db.prisma.io:5432/postgres?sslmode=require&connection_limit=10&pool_timeout=10&connect_timeout=60";

// Import routes - using ultra-simple auth for immediate fix
const authRoutes = require('./auth-ultra-simple');
const bookRoutes = require('../server/src/routes/books');
const borrowRoutes = require('../server/src/routes/borrow');
const adminRoutes = require('../server/src/routes/admin');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? true : "http://localhost:5173",
  credentials: true
}));

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrow', borrowRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

module.exports = app;
