const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Mock users as fallback when database is unavailable
// Password for all: 'changeme' (bcrypt hashed with 10 salt rounds)
const mockUsers = [
  {
    id: 1,
    name: 'Admin User',
    email: 'admin@library.com',
    password: '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga', // 'changeme'
    role: 'ADMIN'
  },
  {
    id: 2,
    name: 'Test User',
    email: 'user@library.com',
    password: '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga', // 'changeme'
    role: 'USER'
  },
  {
    id: 3,
    name: 'Prem Lijo',
    email: 'premlijo1998@gmail.com',
    password: '$2b$10$wg9SJWRQCtLfWesQM5inDuMXGhhpUxpSkPli/ZAdbGWBWkAOK1Pga', // 'changeme'
    role: 'USER'
  }
];

// Try to import prisma, but don't fail if it's not available
let prisma = null;
try {
  prisma = require('../config/database');
  if (!prisma) {
    console.log('Database is null, using mock data');
  }
} catch (e) {
  console.log('Database not available, using mock data:', e.message);
  prisma = null;
}

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // If database is available, use it
    if (prisma) {
      try {
        const existingUser = await prisma.user.findUnique({
          where: { email }
        });

        if (existingUser) {
          return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await prisma.user.create({
          data: { name, email, password: hashedPassword },
          select: { id: true, name: true, email: true, role: true, createdAt: true }
        });

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        return res.status(201).json({ message: 'User created successfully', user, token });
      } catch (dbError) {
        console.log('Database error, falling back to mock:', dbError.message);
      }
    }

    // Fallback: Mock registration
    const existingMockUser = mockUsers.find(u => u.email === email);
    if (existingMockUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const newUser = {
      id: mockUsers.length + 1,
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: 'USER',
      createdAt: new Date()
    };
    mockUsers.push(newUser);

    const token = jwt.sign({ userId: newUser.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      message: 'User created successfully',
      user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
      token
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  console.log("LOGIN ROUTE HIT (Hybrid)");
  console.log("Request body:", req.body);

  try {
    const { email, password } = req.body;
    console.log("Email:", email);

    let user = null;

    // Try database first
    if (prisma) {
      try {
        user = await prisma.user.findUnique({ where: { email } });
        console.log("Database user found:", !!user);
      } catch (dbError) {
        console.log('Database error, using mock:', dbError.message);
      }
    }

    // Fallback to mock users
    if (!user) {
      user = mockUsers.find(u => u.email === email);
      console.log("Mock user found:", !!user);
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    console.log("Input password:", password);
    console.log("Stored hash:", user.password);
    const isMatch = await bcrypt.compare(password, user.password);
    console.log("Password match result:", isMatch);

    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get current user
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    let user = null;

    // Try database first
    if (prisma) {
      try {
        user = await prisma.user.findUnique({
          where: { id: decoded.userId },
          select: { id: true, name: true, email: true, role: true }
        });
      } catch (dbError) {
        console.log('Database error in /me, using mock');
      }
    }

    // Fallback to mock
    if (!user) {
      user = mockUsers.find(u => u.id === decoded.userId);
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('/me error:', error);
    res.status(401).json({ message: 'Invalid token' });
  }
});

module.exports = router;
