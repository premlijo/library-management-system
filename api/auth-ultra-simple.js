const express = require('express');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Ultra simple mock users - plain text passwords for demo
const mockUsers = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@library.com',
    password: 'changeme',
    role: 'ADMIN'
  },
  {
    id: 2,
    username: 'user',
    email: 'user@library.com',
    password: 'changeme',
    role: 'USER'
  },
  {
    id: 3,
    username: 'premlijo',
    email: 'premlijo1998@gmail.com',
    password: 'changeme',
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

    // Check if user exists
    const existingUser = mockUsers.find(u => u.email === email || u.username === username);

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Create new user
    const newUser = {
      id: mockUsers.length + 1,
      username,
      email,
      password: password, // Store plain text for demo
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

// Login - ULTRA SIMPLE
router.post('/login', async (req, res) => {
  try {
    console.log('=== ULTRA SIMPLE LOGIN ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    const { email, password } = req.body;

    if (!email || !password) {
      console.log('Missing email or password');
      return res.status(400).json({ error: 'Email and password are required' });
    }

    console.log('Looking for user:', email);
    console.log('Available users:', mockUsers.map(u => ({ email: u.email, password: u.password })));

    // Find user
    const user = mockUsers.find(u => u.email === email);

    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ error: 'Invalid credentials - user not found' });
    }

    console.log('User found:', user.email);
    console.log('Provided password:', password);
    console.log('Stored password:', user.password);
    console.log('Passwords match:', password === user.password);

    // Simple string comparison
    if (password !== user.password) {
      console.log('Password mismatch');
      return res.status(401).json({ error: 'Invalid credentials - wrong password' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'library-management-jwt-secret-2026-production',
      { expiresIn: '7d' }
    );

    console.log('✅ Login successful for:', user.email);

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
    console.error('❌ Login error:', error);
    res.status(500).json({ error: 'Login failed', details: error.message });
  }
});

// Get current user (me endpoint)
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'library-management-jwt-secret-2026-production');
      const user = mockUsers.find(u => u.id === decoded.userId);
      
      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }

      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      });
    } catch (jwtError) {
      return res.status(401).json({ error: 'Invalid token' });
    }
  } catch (error) {
    console.error('Me endpoint error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

module.exports = router;
