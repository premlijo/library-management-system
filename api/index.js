const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Debug environment variables
console.log('DATABASE_URL loaded:', process.env.DATABASE_URL ? 'SET' : 'NOT SET');
console.log('JWT_SECRET loaded:', process.env.JWT_SECRET ? 'SET' : 'NOT SET');

// Import routes - using REAL server routes with database
const authRoutes = require('../server/src/routes/auth');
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
