const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Mock user data for fallback
// Password hash for 'changeme'
const passwordHash = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

const mockUsers = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@library.com',
    password: passwordHash, // 'changeme'
    role: 'ADMIN'
  },
  {
    id: 2,
    username: 'user',
    email: 'user@library.com',
    password: passwordHash, // 'changeme'
    role: 'USER'
  },
  {
    id: 3,
    username: 'premlijo',
    email: 'premlijo1998@gmail.com',
    password: passwordHash, // 'changeme'
    role: 'USER'
  }
];

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, role = 'USER' } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user exists in mock data
    const existingUser = mockUsers.find(u => u.email === email || u.username === username);

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user (in memory only for demo)
    const newUser = {
      id: mockUsers.length + 1,
      username,
      email,
      password: hashedPassword,
      role
    };

    mockUsers.push(newUser);

    // Generate JWT
    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET || 'library-management-jwt-secret-2026-production',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    console.log('LOGIN ROUTE HIT - SIMPLE AUTH');
    console.log('Request body:', req.body);
    
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    console.log('Email:', email);
    console.log('Password provided:', password ? 'Yes' : 'No');

    // Find user in mock data
    const user = mockUsers.find(u => u.email === email);

    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    console.log('User found:', user.email);

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);

    console.log('Password valid:', isValidPassword);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'library-management-jwt-secret-2026-production',
      { expiresIn: '7d' }
    );

    console.log('Login successful for:', user.email);
    console.log('Token generated:', token ? 'Yes' : 'No');

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      code: error.code
    });
    res.status(500).json({ error: 'Login failed' });
  }
});

module.exports = router;
