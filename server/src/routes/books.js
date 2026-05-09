const express = require('express');
const prisma = require('../config/database');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all books (with pagination and search)
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search, genre, author } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
        { isbn: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (genre) {
      where.genre = { contains: genre, mode: 'insensitive' };
    }
    if (author) {
      where.author = { contains: author, mode: 'insensitive' };
    }

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.book.count({ where })
    ]);

    res.json({
      books,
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

// Get book by ID
router.get('/:id', async (req, res) => {
  try {
    const book = await prisma.book.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        borrowedRecords: {
          where: { status: 'BORROWED' },
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        }
      }
    });

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json(book);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new book (Admin only)
router.post('/', auth, adminAuth, async (req, res) => {
  try {
    const { title, author, isbn, genre, description, totalCopies = 1 } = req.body;

    // Check if book with ISBN already exists
    if (isbn) {
      const existingBook = await prisma.book.findUnique({
        where: { isbn }
      });

      if (existingBook) {
        return res.status(400).json({ message: 'Book with this ISBN already exists' });
      }
    }

    const book = await prisma.book.create({
      data: {
        title,
        author,
        isbn,
        genre,
        description,
        totalCopies: parseInt(totalCopies),
        availableCopies: parseInt(totalCopies)
      }
    });

    res.status(201).json({
      message: 'Book created successfully',
      book
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update book (Admin only)
router.put('/:id', auth, adminAuth, async (req, res) => {
  try {
    const { title, author, isbn, genre, description, totalCopies } = req.body;
    const bookId = parseInt(req.params.id);

    // Check if book exists
    const existingBook = await prisma.book.findUnique({
      where: { id: bookId }
    });

    if (!existingBook) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if ISBN is being changed and if it conflicts with another book
    if (isbn && isbn !== existingBook.isbn) {
      const isbnConflict = await prisma.book.findUnique({
        where: { isbn }
      });

      if (isbnConflict) {
        return res.status(400).json({ message: 'Book with this ISBN already exists' });
      }
    }

    const updateData = { title, author, isbn, genre, description };
    if (totalCopies !== undefined) {
      const newTotalCopies = parseInt(totalCopies);
      const currentlyBorrowed = await prisma.borrowedRecord.count({
        where: { bookId, status: 'BORROWED' }
      });

      if (newTotalCopies < currentlyBorrowed) {
        return res.status(400).json({ 
          message: `Cannot reduce total copies below ${currentlyBorrowed} (currently borrowed)` 
        });
      }

      updateData.totalCopies = newTotalCopies;
      updateData.availableCopies = newTotalCopies - currentlyBorrowed;
    }

    const book = await prisma.book.update({
      where: { id: bookId },
      data: updateData
    });

    res.json({
      message: 'Book updated successfully',
      book
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete book (Admin only)
router.delete('/:id', auth, adminAuth, async (req, res) => {
  try {
    const bookId = parseInt(req.params.id);

    // Check if book exists
    const book = await prisma.book.findUnique({
      where: { id: bookId },
      include: {
        borrowedRecords: {
          where: { status: 'BORROWED' }
        }
      }
    });

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if book has active borrowed records
    if (book.borrowedRecords.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete book with active borrowed records' 
      });
    }

    await prisma.book.delete({
      where: { id: bookId }
    });

    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get available books for borrowing
router.get('/available/list', async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    const where = { availableCopies: { gt: 0 } };
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        orderBy: { title: 'asc' }
      }),
      prisma.book.count({ where })
    ]);

    res.json({
      books,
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

// Fix available copies for all books (Admin only)
router.post('/fix-availability', auth, adminAuth, async (req, res) => {
  try {
    // Get all books
    const books = await prisma.book.findMany();
    
    // Update each book's available copies based on actual borrowed records
    const updates = await Promise.all(
      books.map(async (book) => {
        const borrowedCount = await prisma.borrowedRecord.count({
          where: {
            bookId: book.id,
            status: 'BORROWED'
          }
        });
        
        const correctAvailableCopies = book.totalCopies - borrowedCount;
        
        if (book.availableCopies !== correctAvailableCopies) {
          await prisma.book.update({
            where: { id: book.id },
            data: { availableCopies: correctAvailableCopies }
          });
          
          return {
            bookId: book.id,
            title: book.title,
            oldAvailableCopies: book.availableCopies,
            newAvailableCopies: correctAvailableCopies,
            fixed: true
          };
        }
        
        return {
          bookId: book.id,
          title: book.title,
          oldAvailableCopies: book.availableCopies,
          newAvailableCopies: correctAvailableCopies,
          fixed: false
        };
      })
    );

    const fixedCount = updates.filter(u => u.fixed).length;
    
    res.json({
      message: `Fixed availability for ${fixedCount} out of ${books.length} books`,
      updates
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
