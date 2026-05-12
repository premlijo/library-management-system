const express = require('express');
const { auth } = require('../middleware/auth-hybrid');

const router = express.Router();

// Try to import prisma
let prisma = null;
try {
  prisma = require('../config/database');
  if (!prisma) {
    console.log('Database is null in borrow, using mock data');
  }
} catch (e) {
  console.log('Database not available in borrow, using mock data:', e.message);
  prisma = null;
}

// Mock borrow records
let mockBorrowRecords = [];
let mockBooks = [
  { id: 1, title: 'The Great Gatsby', availableCopies: 3 },
  { id: 2, title: '1984', availableCopies: 5 },
  { id: 3, title: 'To Kill a Mockingbird', availableCopies: 4 }
];

// Helper to update book availability
function updateBookAvailability(bookId, change) {
  const book = mockBooks.find(b => b.id === parseInt(bookId));
  if (book) {
    book.availableCopies += change;
  }
}

// Get current borrows (not returned)
router.get('/current', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    if (prisma) {
      try {
        const currentBorrows = await prisma.borrowedRecord.findMany({
          where: { userId, status: 'BORROWED' },
          include: { book: true }
        });
        return res.json({ currentBorrows });
      } catch (dbError) {
        console.log('Database error in current, using mock:', dbError.message);
      }
    }
    
    // Mock fallback
    const currentBorrows = mockBorrowRecords
      .filter(r => r.userId === userId && r.status === 'BORROWED')
      .map(r => ({
        ...r,
        book: mockBooks.find(b => b.id === r.bookId) || { title: 'Unknown Book' }
      }));
    
    res.json({ currentBorrows });
  } catch (error) {
    console.error('Current borrows error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get my borrow history
router.get('/my-borrows', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 10 } = req.query;
    
    if (prisma) {
      try {
        const [borrowRecords, total] = await Promise.all([
          prisma.borrowedRecord.findMany({
            where: { userId },
            include: { book: true },
            skip: (page - 1) * limit,
            take: parseInt(limit),
            orderBy: { borrowedAt: 'desc' }
          }),
          prisma.borrowedRecord.count({ where: { userId } })
        ]);
        return res.json({
          borrowRecords,
          pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
        });
      } catch (dbError) {
        console.log('Database error in my-borrows, using mock:', dbError.message);
      }
    }
    
    // Mock fallback
    const userRecords = mockBorrowRecords
      .filter(r => r.userId === userId)
      .map(r => ({
        ...r,
        book: mockBooks.find(b => b.id === r.bookId) || { title: 'Unknown Book' }
      }));
    
    const total = userRecords.length;
    const start = (page - 1) * limit;
    const paginated = userRecords.slice(start, start + parseInt(limit));
    
    res.json({
      borrowRecords: paginated,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('My borrows error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Borrow a book
router.post('/borrow/:bookId', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { bookId } = req.params;
    
    if (prisma) {
      try {
        // Check if already borrowed
        const existing = await prisma.borrowedRecord.findFirst({
          where: { userId, bookId: parseInt(bookId), status: 'BORROWED' }
        });
        if (existing) {
          return res.status(400).json({ message: 'You have already borrowed this book' });
        }
        
        // Check book availability
        const book = await prisma.book.findUnique({ where: { id: parseInt(bookId) } });
        if (!book || book.availableCopies <= 0) {
          return res.status(400).json({ message: 'Book not available' });
        }
        
        // Create borrow record
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14);
        
        const borrow = await prisma.borrowedRecord.create({
          data: {
            userId,
            bookId: parseInt(bookId),
            borrowedAt: new Date(),
            dueDate,
            status: 'BORROWED'
          },
          include: { book: true }
        });
        
        // Update book availability
        await prisma.book.update({
          where: { id: parseInt(bookId) },
          data: { availableCopies: book.availableCopies - 1 }
        });
        
        return res.status(201).json({ message: 'Book borrowed successfully', borrowRecord: borrow });
      } catch (dbError) {
        console.log('Database error borrowing book, using mock:', dbError.message);
      }
    }
    
    // Mock fallback
    const existing = mockBorrowRecords.find(r => r.userId === userId && r.bookId === parseInt(bookId) && r.status === 'BORROWED');
    if (existing) {
      return res.status(400).json({ message: 'You have already borrowed this book' });
    }
    
    const book = mockBooks.find(b => b.id === parseInt(bookId));
    if (!book || book.availableCopies <= 0) {
      return res.status(400).json({ message: 'Book not available' });
    }
    
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    
    const borrow = {
      id: mockBorrowRecords.length + 1,
      userId,
      bookId: parseInt(bookId),
      borrowDate: new Date().toISOString(),
      dueDate: dueDate.toISOString(),
      status: 'BORROWED',
      book
    };
    
    mockBorrowRecords.push(borrow);
    updateBookAvailability(bookId, -1);
    
    res.status(201).json({ message: 'Book borrowed successfully', borrowRecord: borrow });
  } catch (error) {
    console.error('Borrow book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Return a book (alternative route for frontend compatibility)
router.post('/return/:id', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    
    if (prisma) {
      try {
        const borrow = await prisma.borrowedRecord.findFirst({
          where: { id: parseInt(id), userId, status: 'BORROWED' }
        });
        
        if (!borrow) {
          return res.status(404).json({ message: 'Borrow record not found' });
        }
        
        // Update borrow record
        const updated = await prisma.borrowedRecord.update({
          where: { id: parseInt(id) },
          data: { status: 'RETURNED', returnedAt: new Date() }
        });
        
        // Update book availability
        await prisma.book.update({
          where: { id: borrow.bookId },
          data: { availableCopies: { increment: 1 } }
        });
        
        return res.json({ message: 'Book returned successfully', borrowRecord: updated });
      } catch (dbError) {
        console.log('Database error returning book, using mock:', dbError.message);
      }
    }
    
    // Mock fallback
    const borrowIndex = mockBorrowRecords.findIndex(r => r.id === parseInt(id) && r.userId === userId && r.status === 'BORROWED');
    if (borrowIndex === -1) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }
    
    mockBorrowRecords[borrowIndex].status = 'RETURNED';
    mockBorrowRecords[borrowIndex].returnDate = new Date().toISOString();
    updateBookAvailability(mockBorrowRecords[borrowIndex].bookId, 1);
    
    res.json({ message: 'Book returned successfully', borrowRecord: mockBorrowRecords[borrowIndex] });
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Return a book (original route)
router.post('/:id/return', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    
    if (prisma) {
      try {
        const borrow = await prisma.borrowedRecord.findFirst({
          where: { id: parseInt(id), userId, status: 'BORROWED' }
        });
        
        if (!borrow) {
          return res.status(404).json({ message: 'Borrow record not found' });
        }
        
        // Update borrow record
        const updated = await prisma.borrowedRecord.update({
          where: { id: parseInt(id) },
          data: { status: 'RETURNED', returnDate: new Date() }
        });
        
        // Update book availability
        await prisma.book.update({
          where: { id: borrow.bookId },
          data: { availableCopies: { increment: 1 } }
        });
        
        return res.json({ message: 'Book returned successfully', borrowRecord: updated });
      } catch (dbError) {
        console.log('Database error returning book, using mock:', dbError.message);
      }
    }
    
    // Mock fallback
    const borrowIndex = mockBorrowRecords.findIndex(r => r.id === parseInt(id) && r.userId === userId && r.status === 'BORROWED');
    if (borrowIndex === -1) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }
    
    mockBorrowRecords[borrowIndex].status = 'RETURNED';
    mockBorrowRecords[borrowIndex].returnDate = new Date().toISOString();
    updateBookAvailability(mockBorrowRecords[borrowIndex].bookId, 1);
    
    res.json({ message: 'Book returned successfully', borrowRecord: mockBorrowRecords[borrowIndex] });
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Extend due date for a borrowed book
router.put('/extend/:id', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    
    if (prisma) {
      try {
        const borrow = await prisma.borrowedRecord.findFirst({
          where: { id: parseInt(id), userId, status: 'BORROWED' }
        });
        
        if (!borrow) {
          return res.status(404).json({ message: 'Borrow record not found' });
        }
        
        // Extend due date by 7 days
        const newDueDate = new Date(borrow.dueDate);
        newDueDate.setDate(newDueDate.getDate() + 7);
        
        const updated = await prisma.borrowedRecord.update({
          where: { id: parseInt(id) },
          data: { dueDate: newDueDate }
        });
        
        return res.json({ 
          message: 'Due date extended successfully', 
          borrowRecord: updated,
          newDueDate: newDueDate
        });
      } catch (dbError) {
        console.log('Database error extending due date, using mock:', dbError.message);
      }
    }
    
    // Mock fallback
    const borrowIndex = mockBorrowRecords.findIndex(r => r.id === parseInt(id) && r.userId === userId && r.status === 'BORROWED');
    if (borrowIndex === -1) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }
    
    const borrow = mockBorrowRecords[borrowIndex];
    const newDueDate = new Date(borrow.dueDate);
    newDueDate.setDate(newDueDate.getDate() + 7);
    borrow.dueDate = newDueDate.toISOString();
    
    res.json({ 
      message: 'Due date extended successfully', 
      borrowRecord: borrow,
      newDueDate: newDueDate
    });
  } catch (error) {
    console.error('Extend due date error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
