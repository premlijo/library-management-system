const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Debug environment variables
console.log('=== Server Starting ===');
console.log('DATABASE_URL loaded:', process.env.DATABASE_URL ? 'SET' : 'NOT SET');
console.log('JWT_SECRET loaded:', process.env.JWT_SECRET ? 'SET' : 'NOT SET');

const authRoutes = require('../src/routes/auth-hybrid');
const bookRoutes = require('../src/routes/books');
const borrowRoutes = require('../src/routes/borrow');
const adminRoutes = require('../src/routes/admin');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrow', borrowRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

module.exports = app;
