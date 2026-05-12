const express = require('express');
const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all users (Admin only)
router.get('/users', auth, adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search, role } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (role) {
      where.role = role.toUpperCase();
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              borrowedRecords: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.user.count({ where })
    ]);

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user by ID (Admin only)
router.get('/users/:id', auth, adminAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(req.params.id) },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        borrowedRecords: {
          include: {
            book: {
              select: { id: true, title: true, author: true, isbn: true }
            }
          },
          orderBy: { borrowedAt: 'desc' }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user role (Admin only)
router.put('/users/:id/role', auth, adminAuth, async (req, res) => {
  try {
    const { role } = req.body;
    const userId = parseInt(req.params.id);

    if (!['USER', 'ADMIN'].includes(role.toUpperCase())) {
      return res.status(400).json({ message: 'Invalid role. Must be USER or ADMIN' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent admin from changing their own role
    if (userId === req.user.id) {
      return res.status(400).json({ message: 'Cannot change your own role' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role: role.toUpperCase() },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        updatedAt: true
      }
    });

    res.json({
      message: 'User role updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user (Admin only)
router.delete('/users/:id', auth, adminAuth, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        borrowedRecords: {
          where: { status: 'BORROWED' }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent admin from deleting themselves
    if (userId === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    // Check if user has active borrowed books
    if (user.borrowedRecords.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete user with active borrowed books' 
      });
    }

    await prisma.user.delete({
      where: { id: userId }
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create user (Admin only)
router.post('/users', auth, adminAuth, async (req, res) => {
  try {
    const { name, email, password, role = 'USER' } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role.toUpperCase()
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    res.status(201).json({
      message: 'User created successfully',
      user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard statistics (Admin only)
router.get('/dashboard', auth, adminAuth, async (req, res) => {
  try {
    const [
      totalUsers,
      totalBooks,
      totalBorrows,
      activeBorrows,
      overdueBorrows,
      recentBorrows
    ] = await Promise.all([
      prisma.user.count(),
      prisma.book.count(),
      prisma.borrowedRecord.count(),
      prisma.borrowedRecord.count({ where: { status: 'BORROWED' } }),
      prisma.borrowedRecord.count({
        where: {
          status: 'BORROWED',
          dueDate: { lt: new Date() }
        }
      }),
      prisma.borrowedRecord.findMany({
        take: 5,
        orderBy: [
          { borrowedAt: 'desc' },
          { createdAt: 'desc' }
        ],
        include: {
          user: {
            select: { id: true, name: true, email: true }
          },
          book: {
            select: { id: true, title: true, author: true }
          }
        }
      })
    ]);

    const popularBooks = await prisma.borrowedRecord.groupBy({
      by: ['bookId'],
      where: { status: 'BORROWED' },
      _count: { bookId: true },
      orderBy: { _count: { bookId: 'desc' } },
      take: 5
    });

    const popularBookDetails = await prisma.book.findMany({
      where: {
        id: { in: popularBooks.map(b => b.bookId) }
      },
      select: { id: true, title: true, author: true }
    });

    res.json({
      stats: {
        totalUsers,
        totalBooks,
        totalBorrows,
        activeBorrows,
        overdueBorrows
      },
      recentBorrows,
      popularBooks: popularBooks.map(book => ({
        ...book,
        book: popularBookDetails.find(b => b.id === book.bookId)
      }))
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reset user password (Admin only)
router.put('/users/:id/reset-password', auth, adminAuth, async (req, res) => {
  try {
    const { newPassword } = req.body;
    const userId = parseInt(req.params.id);

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Test endpoint for admin routes
router.get('/test', auth, adminAuth, async (req, res) => {
  try {
    res.json({ 
      message: 'Admin routes working',
      user: req.user,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Admin test error:', error);
    res.status(500).json({ message: 'Admin test failed' });
  }
});

// Get all borrows (Admin only)
router.get('/borrows', auth, adminAuth, async (req, res) => {
  try {
    console.log('Admin borrows request:', {
      query: req.query,
      user: req.user
    });

    const { page = 1, limit = 10, search, status } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (search) {
      where.OR = [
        { user: { name: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { book: { title: { contains: search, mode: 'insensitive' } } },
        { book: { author: { contains: search, mode: 'insensitive' } } }
      ];
    }
    if (status) {
      where.status = status.toUpperCase();
    }

    console.log('Admin borrows query params:', { page, limit, search, status, where });

    const [borrows, total] = await Promise.all([
      prisma.borrowedRecord.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        include: {
          user: {
            select: { id: true, name: true, email: true }
          },
          book: {
            select: { id: true, title: true, author: true, isbn: true }
          }
        },
        orderBy: [
          { borrowedAt: 'desc' },
          { createdAt: 'desc' }
        ]
      }),
      prisma.borrowedRecord.count({ where })
    ]);

    console.log('Admin borrows result:', { borrowsCount: borrows.length, total });

    res.json({
      borrows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Admin borrows error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      message: 'Failed to fetch borrows',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal Server Error'
    });
  }
});

module.exports = router;
