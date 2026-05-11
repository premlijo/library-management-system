const express = require('express');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Mock borrowed records
const mockBorrowedRecords = [];

// Mock books (shared with books-simple)
const mockBooks = [
  { id: 1, title: 'The Great Gatsby', availableCopies: 2 },
  { id: 2, title: '1984', availableCopies: 3 },
  { id: 3, title: 'To Kill a Mockingbird', availableCopies: 1 }
];

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.substring(7);
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'library-management-jwt-secret-2026-production');
    req.user = decoded;
    next();
  } catch (jwtError) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Get current user's borrowed books
router.get('/current', authenticateToken, (req, res) => {
  const userRecords = mockBorrowedRecords.filter(
    record => record.userId === req.user.userId && record.status === 'BORROWED'
  );
  
  const result = userRecords.map(record => ({
    ...record,
    book: mockBooks.find(b => b.id === record.bookId) || { id: record.bookId, title: 'Unknown Book' }
  }));
  
  res.json(result);
});

// Borrow a book
router.post('/', authenticateToken, (req, res) => {
  const { bookId, dueDate } = req.body;
  
  const book = mockBooks.find(b => b.id === parseInt(bookId));
  
  if (!book) {
    return res.status(404).json({ error: 'Book not found' });
  }
  
  if (book.availableCopies <= 0) {
    return res.status(400).json({ error: 'Book not available' });
  }
  
  // Check if user already borrowed this book
  const existingBorrow = mockBorrowedRecords.find(
    record => record.userId === req.user.userId && 
              record.bookId === parseInt(bookId) && 
              record.status === 'BORROWED'
  );
  
  if (existingBorrow) {
    return res.status(400).json({ error: 'You already borrowed this book' });
  }
  
  // Create borrow record
  const borrowRecord = {
    id: mockBorrowedRecords.length + 1,
    userId: req.user.userId,
    bookId: parseInt(bookId),
    borrowDate: new Date().toISOString(),
    dueDate: dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    returnDate: null,
    status: 'BORROWED'
  };
  
  mockBorrowedRecords.push(borrowRecord);
  
  // Decrease available copies
  book.availableCopies--;
  
  res.status(201).json({
    ...borrowRecord,
    book
  });
});

// Return a book
router.post('/:id/return', authenticateToken, (req, res) => {
  const borrowId = parseInt(req.params.id);
  
  const borrowRecord = mockBorrowedRecords.find(
    record => record.id === borrowId && record.userId === req.user.userId
  );
  
  if (!borrowRecord) {
    return res.status(404).json({ error: 'Borrow record not found' });
  }
  
  if (borrowRecord.status === 'RETURNED') {
    return res.status(400).json({ error: 'Book already returned' });
  }
  
  // Update record
  borrowRecord.status = 'RETURNED';
  borrowRecord.returnDate = new Date().toISOString();
  
  // Increase available copies
  const book = mockBooks.find(b => b.id === borrowRecord.bookId);
  if (book) {
    book.availableCopies++;
  }
  
  res.json({
    ...borrowRecord,
    book: book || { id: borrowRecord.bookId, title: 'Unknown Book' }
  });
});

module.exports = router;
