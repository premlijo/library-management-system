const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function seed() {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await prisma.borrowedRecord.deleteMany();
    await prisma.book.deleteMany();
    await prisma.user.deleteMany();

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.create({
      data: {
        name: 'Admin User',
        email: 'admin@library.com',
        password: adminPassword,
        role: 'ADMIN',
      },
    });

    // Create regular users
    const userPassword = await bcrypt.hash('user123', 10);
    const user1 = await prisma.user.create({
      data: {
        name: 'John Doe',
        email: 'john@library.com',
        password: userPassword,
        role: 'USER',
      },
    });

    const user2 = await prisma.user.create({
      data: {
        name: 'Jane Smith',
        email: 'jane@library.com',
        password: userPassword,
        role: 'USER',
      },
    });

    console.log('👥 Created users');

    // Create books
    const books = [
      {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        isbn: '978-0-7432-7356-5',
        genre: 'Classic Fiction',
        description: 'A classic American novel set in the Jazz Age.',
        totalCopies: 3,
        availableCopies: 3,
      },
      {
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        isbn: '978-0-06-112008-4',
        genre: 'Fiction',
        description: 'A gripping tale of racial injustice and childhood innocence.',
        totalCopies: 5,
        availableCopies: 4,
      },
      {
        title: '1984',
        author: 'George Orwell',
        isbn: '978-0-452-28423-4',
        genre: 'Dystopian Fiction',
        description: 'A dystopian social science fiction novel.',
        totalCopies: 4,
        availableCopies: 2,
      },
      {
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        isbn: '978-0-14-143951-8',
        genre: 'Romance',
        description: 'A romantic novel of manners.',
        totalCopies: 2,
        availableCopies: 2,
      },
      {
        title: 'The Catcher in the Rye',
        author: 'J.D. Salinger',
        isbn: '978-0-316-76948-0',
        genre: 'Fiction',
        description: 'A story about teenage rebellion and angst.',
        totalCopies: 3,
        availableCopies: 1,
      },
      {
        title: 'Harry Potter and the Sorcerer\'s Stone',
        author: 'J.K. Rowling',
        isbn: '978-0-439-70818-8',
        genre: 'Fantasy',
        description: 'The first book in the Harry Potter series.',
        totalCopies: 6,
        availableCopies: 6,
      },
      {
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        isbn: '978-0-547-92822-7',
        genre: 'Fantasy',
        description: 'A fantasy novel about a hobbit\'s adventure.',
        totalCopies: 4,
        availableCopies: 3,
      },
      {
        title: 'Sapiens: A Brief History of Humankind',
        author: 'Yuval Noah Harari',
        isbn: '978-0-06-231609-7',
        genre: 'Non-Fiction',
        description: 'A brief history of the human race.',
        totalCopies: 2,
        availableCopies: 2,
      },
      {
        title: 'The Alchemist',
        author: 'Paulo Coelho',
        isbn: '978-0-06-250217-4',
        genre: 'Fiction',
        description: 'A philosophical book about following your dreams.',
        totalCopies: 3,
        availableCopies: 3,
      },
      {
        title: 'Dune',
        author: 'Frank Herbert',
        isbn: '978-0-441-17271-9',
        genre: 'Science Fiction',
        description: 'A science fiction novel set in a distant future.',
        totalCopies: 2,
        availableCopies: 1,
      },
    ];

    for (const book of books) {
      await prisma.book.create({ data: book });
    }

    console.log('📚 Created books');

    // Create some sample borrow records
    const allBooks = await prisma.book.findMany();
    
    // Create some borrowed records
    await prisma.borrowedRecord.create({
      data: {
        userId: user1.id,
        bookId: allBooks[1].id, // To Kill a Mockingbird
        borrowedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago (overdue)
        status: 'BORROWED',
      },
    });

    await prisma.borrowedRecord.create({
      data: {
        userId: user2.id,
        bookId: allBooks[0].id, // The Great Gatsby
        borrowedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        dueDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000), // 9 days from now
        status: 'BORROWED',
      },
    });

    await prisma.borrowedRecord.create({
      data: {
        userId: user1.id,
        bookId: allBooks[2].id, // 1984
        borrowedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
        dueDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        returnedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), // 8 days ago
        status: 'RETURNED',
      },
    });

    console.log('📖 Created sample borrow records');

    console.log('✅ Database seeding completed successfully!');
    console.log('\n🔐 Login Credentials:');
    console.log('Admin: admin@library.com / admin123');
    console.log('User: john@library.com / user123');
    console.log('User: jane@library.com / user123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seed();
