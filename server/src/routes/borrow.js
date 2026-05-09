const express = require('express');
const prisma = require('../config/database');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Borrow a book
router.post('/borrow/:bookId', auth, async (req, res) => {
  try {
    const bookId = parseInt(req.params.bookId);
    const userId = req.user.id;
    const { dueDays = 14 } = req.body;

    // Check if book exists and is available
    const book = await prisma.book.findUnique({
      where: { id: bookId }
    });

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({ message: 'Book is not available for borrowing' });
    }

    // Check if user already has this book borrowed
    const existingBorrow = await prisma.borrowedRecord.findFirst({
      where: {
        userId,
        bookId,
        status: 'BORROWED'
      }
    });

    if (existingBorrow) {
      return res.status(400).json({ message: 'You have already borrowed this book' });
    }

    // Calculate due date
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + parseInt(dueDays));

    // Create borrow record and update book availability
    const [borrowRecord] = await prisma.$transaction([
      prisma.borrowedRecord.create({
        data: {
          userId,
          bookId,
          dueDate
        },
        include: {
          user: {
            select: { id: true, name: true, email: true }
          },
          book: {
            select: { id: true, title: true, author: true }
          }
        }
      }),
      prisma.book.update({
        where: { id: bookId },
        data: {
          availableCopies: {
            decrement: 1
          }
        }
      })
    ]);

    res.status(201).json({
      message: 'Book borrowed successfully',
      borrowRecord
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Return a book
router.post('/return/:borrowId', auth, async (req, res) => {
  try {
    const borrowId = parseInt(req.params.borrowId);
    const userId = req.user.id;

    // Find the borrow record
    const borrowRecord = await prisma.borrowedRecord.findUnique({
      where: { id: borrowId },
      include: { book: true }
    });

    if (!borrowRecord) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    // Check if the borrow belongs to the user or if user is admin
    if (borrowRecord.userId !== userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized to return this book' });
    }

    if (borrowRecord.status !== 'BORROWED') {
      return res.status(400).json({ message: 'Book has already been returned' });
    }

    // Update borrow record and book availability
    const [updatedRecord] = await prisma.$transaction([
      prisma.borrowedRecord.update({
        where: { id: borrowId },
        data: {
          status: 'RETURNED',
          returnedAt: new Date()
        },
        include: {
          user: {
            select: { id: true, name: true, email: true }
          },
          book: {
            select: { id: true, title: true, author: true }
          }
        }
      }),
      prisma.book.update({
        where: { id: borrowRecord.bookId },
        data: {
          availableCopies: {
            increment: 1
          }
        }
      })
    ]);

    res.json({
      message: 'Book returned successfully',
      borrowRecord: updatedRecord
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's borrow history
router.get('/my-borrows', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    const where = { userId };
    if (status) {
      where.status = status.toUpperCase();
    }

    const [borrowRecords, total] = await Promise.all([
      prisma.borrowedRecord.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        include: {
          book: {
            select: { id: true, title: true, author: true, isbn: true }
          }
        },
        orderBy: { borrowedAt: 'desc' }
      }),
      prisma.borrowedRecord.count({ where })
    ]);

    res.json({
      borrowRecords,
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

// Get all borrow records (Admin only)
router.get('/all', auth, adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, userId, bookId } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (status) {
      where.status = status.toUpperCase();
    }
    if (userId) {
      where.userId = parseInt(userId);
    }
    if (bookId) {
      where.bookId = parseInt(bookId);
    }

    const [borrowRecords, total] = await Promise.all([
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
        orderBy: { borrowedAt: 'desc' }
      }),
      prisma.borrowedRecord.count({ where })
    ]);

    res.json({
      borrowRecords,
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

// Get overdue books (Admin only)
router.get('/overdue', auth, adminAuth, async (req, res) => {
  try {
    const overdueRecords = await prisma.borrowedRecord.findMany({
      where: {
        status: 'BORROWED',
        dueDate: {
          lt: new Date()
        }
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        },
        book: {
          select: { id: true, title: true, author: true, isbn: true }
        }
      },
      orderBy: { dueDate: 'asc' }
    });

    res.json({
      overdueRecords,
      count: overdueRecords.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current borrowed books for a user
router.get('/current', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const currentBorrows = await prisma.borrowedRecord.findMany({
      where: {
        userId,
        status: 'BORROWED'
      },
      include: {
        book: {
          select: { id: true, title: true, author: true, isbn: true }
        }
      },
      orderBy: { dueDate: 'asc' }
    });

    res.json({
      currentBorrows,
      count: currentBorrows.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Extend due date for a borrowed book
router.put('/extend/:borrowId', auth, async (req, res) => {
  try {
    const borrowId = parseInt(req.params.borrowId);
    const userId = req.user.id;
    const { extendDays = 7 } = req.body;

    // Find the borrow record
    const borrowRecord = await prisma.borrowedRecord.findUnique({
      where: { id: borrowId }
    });

    if (!borrowRecord) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    // Check if the borrow belongs to the user or if user is admin
    if (borrowRecord.userId !== userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized to extend this borrow' });
    }

    if (borrowRecord.status !== 'BORROWED') {
      return res.status(400).json({ message: 'Cannot extend returned book' });
    }

    // Calculate new due date
    const newDueDate = new Date(borrowRecord.dueDate);
    newDueDate.setDate(newDueDate.getDate() + parseInt(extendDays));

    const updatedRecord = await prisma.borrowedRecord.update({
      where: { id: borrowId },
      data: {
        dueDate: newDueDate
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        },
        book: {
          select: { id: true, title: true, author: true }
        }
      }
    });

    res.json({
      message: 'Due date extended successfully',
      borrowRecord: updatedRecord
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
