# Library Management System

A full-stack web application for managing library operations including user authentication, book management, and borrowing/returning system.

## Features

### Authentication
- User registration and login with JWT-based authentication
- Role-based access control (User/Admin)
- Secure password hashing with bcrypt

### Library Management
- Add, view, edit, and delete books
- Book availability tracking
- Search and filter functionality
- ISBN support

### Borrow/Return System
- Users can borrow available books
- Return borrowed books
- Extend due dates
- Track borrow history
- Overdue book tracking

### Admin Panel
- User management (create, delete, role changes)
- System statistics and dashboard
- View all borrow records
- Manage overdue books

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Prisma** - ORM for database management
- **PostgreSQL** - Database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI framework
- **React Router** - Client-side routing
- **Bootstrap** - CSS framework
- **Axios** - HTTP client

## Project Structure

```
library-management-system/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/      # Login/Register components
│   │   │   └── Layout/    # Navbar component
│   │   ├── contexts/        # React contexts
│   │   ├── pages/          # Page components
│   │   │   ├── Admin/      # Admin pages
│   │   │   └── ...        # Other pages
│   │   ├── services/        # API services
│   │   ├── styles/         # Global styles
│   │   └── utils/          # Utility functions
│   └── package.json
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── config/        # Database configuration
│   │   ├── middleware/    # Auth middleware
│   │   ├── routes/        # API routes
│   │   └── server.js      # Main server file
│   ├── prisma/           # Database schema and migrations
│   ├── seed.js           # Database seeding script
│   └── package.json
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Database Setup
1. The project uses PostgreSQL database via Prisma
2. Database URL is configured in `server/.env`
3. Run migrations: `cd server && npx prisma migrate dev`
4. Seed sample data: `cd server && node seed.js`

### Backend Setup
1. Navigate to server directory: `cd server`
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`
4. Server runs on: `http://localhost:5000`

### Frontend Setup
1. Navigate to client directory: `cd client`
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`
4. Application runs on: `http://localhost:5173`

## Default Login Credentials

After running the seed script, you can use these credentials:

### Admin User
- **Email:** admin@library.com
- **Password:** admin123
- **Role:** Administrator

### Regular Users
- **Email:** john@library.com
- **Password:** user123
- **Role:** User

- **Email:** jane@library.com
- **Password:** user123
- **Role:** User

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Books
- `GET /api/books` - Get all books (with pagination, search, filters)
- `GET /api/books/:id` - Get book by ID
- `POST /api/books` - Create book (Admin only)
- `PUT /api/books/:id` - Update book (Admin only)
- `DELETE /api/books/:id` - Delete book (Admin only)
- `GET /api/books/available/list` - Get available books

### Borrow/Return
- `POST /api/borrow/borrow/:bookId` - Borrow a book
- `POST /api/borrow/return/:borrowId` - Return a book
- `GET /api/borrow/my-borrows` - Get user's borrow history
- `GET /api/borrow/current` - Get current borrowed books
- `PUT /api/borrow/extend/:borrowId` - Extend due date

### Admin
- `GET /api/admin/dashboard` - Get admin statistics
- `GET /api/admin/users` - Get all users
- `POST /api/admin/users` - Create user
- `PUT /api/admin/users/:id/role` - Update user role
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/borrows` - Get all borrow records
- `GET /api/admin/overdue` - Get overdue books

## Features Usage

### For Regular Users
1. **Dashboard**: View current borrows and available books
2. **Browse Books**: Search, filter, and borrow books
3. **My Borrows**: View borrow history, return books, extend due dates

### For Admins
1. **Admin Dashboard**: System statistics and overview
2. **User Management**: Create users, manage roles, delete users
3. **Book Management**: Full CRUD operations on books
4. **Borrow Management**: View all borrow records and overdue books

## Security Features

- JWT-based authentication with secure token storage
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- CORS configuration for API security

## Development

### Environment Variables
Create `.env` file in server directory:
```
DATABASE_URL="your-postgres-connection-string"
JWT_SECRET="your-super-secret-jwt-key"
```

### Database Migrations
```bash
cd server
npx prisma migrate dev --name migration-name
```

### Seeding Database
```bash
cd server
node seed.js
```

## Deployment

### Production Build
1. Build frontend: `cd client && npm run build`
2. Start production server: `cd server && npm start`

### Environment Setup
- Set `NODE_ENV=production` for production
- Configure production database URL
- Use HTTPS in production
- Set secure JWT_SECRET

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes and test
4. Submit pull request

## License

This project is licensed under the MIT License.

## Contact

For any queries or support, please contact the development team.
