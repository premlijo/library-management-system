const express = require('express');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Mock books data
const mockBooks = [
  {
    id: 1,
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '978-0-7432-7356-5',
    description: 'A novel set in the Jazz Age that tells the story of Jay Gatsby.',
    totalCopies: 3,
    availableCopies: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    title: '1984',
    author: 'George Orwell',
    isbn: '978-0-452-28423-4',
    description: 'A dystopian novel about totalitarian regime.',
    totalCopies: 5,
    availableCopies: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    isbn: '978-0-06-112008-4',
    description: 'A novel about racial injustice in the American South.',
    totalCopies: 4,
    availableCopies: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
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

// Get all books
router.get('/', authenticateToken, (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedBooks = mockBooks.slice(startIndex, endIndex);
  
  res.json({
    books: paginatedBooks,
    pagination: {
      page,
      limit,
      total: mockBooks.length,
      pages: Math.ceil(mockBooks.length / limit)
    }
  });
});

// Get available books
router.get('/available/list', authenticateToken, (req, res) => {
  const availableBooks = mockBooks.filter(book => book.availableCopies > 0);
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 100;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedBooks = availableBooks.slice(startIndex, endIndex);
  
  res.json({
    books: paginatedBooks,
    pagination: {
      page,
      limit,
      total: availableBooks.length,
      pages: Math.ceil(availableBooks.length / limit)
    }
  });
});

// Get book by ID
router.get('/:id', authenticateToken, (req, res) => {
  const bookId = parseInt(req.params.id);
  const book = mockBooks.find(b => b.id === bookId);
  
  if (!book) {
    return res.status(404).json({ error: 'Book not found' });
  }
  
  res.json(book);
});

// Create book (admin only)
router.post('/', authenticateToken, (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const { title, author, isbn, description, totalCopies } = req.body;
  
  const newBook = {
    id: mockBooks.length + 1,
    title,
    author,
    isbn,
    description,
    totalCopies: totalCopies || 1,
    availableCopies: totalCopies || 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  mockBooks.push(newBook);
  res.status(201).json(newBook);
});

module.exports = router;
