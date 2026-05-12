const jwt = require('jsonwebtoken');

// Mock users for fallback
const mockUsers = [
  {
    id: 1,
    name: 'Admin User',
    email: 'admin@library.com',
    password: '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga',
    role: 'ADMIN'
  },
  {
    id: 2,
    name: 'Test User',
    email: 'user@library.com',
    password: '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga',
    role: 'USER'
  },
  {
    id: 3,
    name: 'Prem Lijo',
    email: 'premlijo1998@gmail.com',
    password: '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga',
    role: 'USER'
  }
];

// Try to import prisma
let prisma = null;
try {
  prisma = require('../config/database');
  if (!prisma) {
    console.log('Database is null in auth middleware, using mock users');
  }
} catch (e) {
  console.log('Database not available in auth middleware, using mock users');
  prisma = null;
}

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    let user = null;

    // Try database first
    if (prisma) {
      try {
        user = await prisma.user.findUnique({
          where: { id: decoded.userId },
          select: { id: true, email: true, name: true, role: true }
        });
      } catch (dbError) {
        console.log('Database error in auth middleware, using mock:', dbError.message);
      }
    }

    // Fallback to mock users
    if (!user) {
      user = mockUsers.find(u => u.id === decoded.userId);
    }

    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.user = user;
    req.user.userId = user.id; // Ensure userId is set
    next();
  } catch (error) {
    console.log('Auth error:', error.message);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const adminAuth = (req, res, next) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

module.exports = { auth, adminAuth };
