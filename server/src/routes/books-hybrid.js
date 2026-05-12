const express = require('express');
const { auth, adminAuth } = require('../middleware/auth-hybrid');

const router = express.Router();

// Try to import prisma
let prisma = null;
try {
  prisma = require('../config/database');
  if (!prisma) {
    console.log('Database is null in books, using mock data');
  }
} catch (e) {
  console.log('Database not available in books, using mock data:', e.message);
  prisma = null;
}

// Mock books data
let mockBooks = [
  {
    id: 1,
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '978-0-7432-7356-5',
    description: 'A novel set in the Jazz Age that tells the story of Jay Gatsby and his unrequited love for Daisy Buchanan.',
    totalCopies: 3,
    availableCopies: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    title: '1984',
    author: 'George Orwell',
    isbn: '978-0-452-28423-4',
    description: 'A dystopian novel about totalitarian regime and Big Brother surveillance.',
    totalCopies: 5,
    availableCopies: 5,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    isbn: '978-0-06-112008-4',
    description: 'A novel about racial injustice and childhood innocence in the American South.',
    totalCopies: 4,
    availableCopies: 4,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// Get all books (with pagination and search)
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    
    if (prisma) {
      try {
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
          where.OR = [
            { title: { contains: search, mode: 'insensitive' } },
            { author: { contains: search, mode: 'insensitive' } }
          ];
        }
        
        const [books, total] = await Promise.all([
          prisma.book.findMany({ where, skip: parseInt(skip), take: parseInt(limit) }),
          prisma.book.count({ where })
        ]);
        
        return res.json({
          books,
          pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
        });
      } catch (dbError) {
        console.log('Database error in GET /books, using mock:', dbError.message);
      }
    }
    
    // Mock fallback
    let filteredBooks = mockBooks;
    if (search) {
      const searchLower = search.toLowerCase();
      filteredBooks = mockBooks.filter(b => 
        b.title.toLowerCase().includes(searchLower) || 
        b.author.toLowerCase().includes(searchLower)
      );
    }
    
    const total = filteredBooks.length;
    const start = (page - 1) * limit;
    const paginatedBooks = filteredBooks.slice(start, start + parseInt(limit));
    
    res.json({
      books: paginatedBooks,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('Books error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get available books list
router.get('/available/list', async (req, res) => {
  try {
    const { page = 1, limit = 100 } = req.query;
    
    if (prisma) {
      try {
        const where = { availableCopies: { gt: 0 } };
        const [books, total] = await Promise.all([
          prisma.book.findMany({ where, take: parseInt(limit) }),
          prisma.book.count({ where })
        ]);
        return res.json({ books, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) } });
      } catch (dbError) {
        console.log('Database error in available/list, using mock:', dbError.message);
      }
    }
    
    // Mock fallback
    const availableBooks = mockBooks.filter(b => b.availableCopies > 0);
    res.json({ books: availableBooks, pagination: { page: 1, limit: 100, total: availableBooks.length, pages: 1 } });
  } catch (error) {
    console.error('Available books error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single book
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (prisma) {
      try {
        const book = await prisma.book.findUnique({ where: { id: parseInt(id) } });
        if (!book) return res.status(404).json({ message: 'Book not found' });
        return res.json(book);
      } catch (dbError) {
        console.log('Database error in GET /book/:id, using mock:', dbError.message);
      }
    }
    
    // Mock fallback
    const book = mockBooks.find(b => b.id === parseInt(id));
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (error) {
    console.error('Get book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Create book
router.post('/', auth, adminAuth, async (req, res) => {
  try {
    const { title, author, isbn, description, totalCopies } = req.body;
    
    if (prisma) {
      try {
        const book = await prisma.book.create({
          data: { title, author, isbn, description, totalCopies: parseInt(totalCopies), availableCopies: parseInt(totalCopies) }
        });
        return res.status(201).json({ message: 'Book created successfully', book });
      } catch (dbError) {
        console.log('Database error creating book, using mock:', dbError.message);
      }
    }
    
    // Mock fallback
    const newBook = {
      id: mockBooks.length + 1,
      title,
      author,
      isbn,
      description,
      totalCopies: parseInt(totalCopies),
      availableCopies: parseInt(totalCopies),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    mockBooks.push(newBook);
    res.status(201).json({ message: 'Book created successfully', book: newBook });
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
