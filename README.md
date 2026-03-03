# LibraryHub - Modern Library Management System

A full-featured library management system built with React, TypeScript, and Tailwind CSS. Features role-based access control, book management, borrowing system with automatic fine calculation, and a beautiful modern UI.

## Features

### Authentication & Authorization
- User registration and login
- Role-based access control (Admin/User)
- Protected routes
- Simulated JWT authentication with localStorage

### Admin Features
- **Dashboard**: View statistics (total books, users, borrowed books, available copies)
- **Add Books**: Add new books with all details (title, author, category, ISBN, quantity, description, year)
- **Manage Books**: Edit, delete, search, filter by category, pagination
- **Users Management**: View all registered users
- **Borrow Records**: View all borrowing history with status tracking

### User Features
- **Browse Books**: Grid view with search and category filters
- **Borrow Books**: Modal confirmation with due date information
- **My Borrows**: Track currently borrowed books and history
- **Return Books**: Easy return with automatic fine calculation
- **Profile**: View and edit account information

### Advanced Features
- **Fine Calculation**: Automatic ₹10/day fine for overdue returns
- **Overdue Tracking**: Automatic status update for overdue books
- **Dark Mode**: Toggle between light and dark themes
- **Toast Notifications**: User feedback for all actions
- **Responsive Design**: Mobile, tablet, and desktop optimized
- **Real-time Updates**: Available copies update automatically

## Tech Stack

- **React 18.3** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling
- **React Router 7** - Routing
- **Lucide React** - Icons
- **Radix UI** - Accessible components
- **Sonner** - Toast notifications
- **LocalStorage** - Data persistence

## Demo Credentials

**Admin Account:**
- Email: admin@library.com
- Password: any password

## Project Structure

```
src/app/
├── components/
│   ├── DashboardLayout.tsx    # Main dashboard layout with sidebar
│   └── ui/                    # Reusable UI components
├── context/
│   └── AuthContext.tsx        # Authentication context
├── pages/
│   ├── LandingPage.tsx        # Public landing page
│   ├── LoginPage.tsx          # Login form
│   ├── RegisterPage.tsx       # Registration form
│   ├── AdminDashboard.tsx     # Admin dashboard
│   ├── AddBookPage.tsx        # Add new book
│   ├── ManageBooksPage.tsx    # Manage books table
│   ├── UsersPage.tsx          # Users management
│   ├── BorrowRecordsPage.tsx  # All borrow records
│   ├── UserDashboard.tsx      # User dashboard
│   ├── BooksListingPage.tsx   # Browse books
│   ├── MyBorrowsPage.tsx      # User's borrows
│   ├── ProfilePage.tsx        # User profile
│   └── NotFoundPage.tsx       # 404 page
├── types/
│   └── index.ts               # TypeScript interfaces
├── utils/
│   └── storage.ts             # LocalStorage utilities
├── routes.tsx                 # Route configuration
└── App.tsx                    # Main app component
```

## Key Concepts

### Data Models

**User**
- id, name, email, role (admin/user), createdAt

**Book**
- id, title, author, category, isbn, quantity, availableCopies, description, publishedYear, createdAt

**Borrow**
- id, userId, bookId, userName, bookTitle, borrowDate, dueDate, returnDate, status, fine

### Business Logic

- Books have total quantity and available copies
- Borrowing period: 14 days
- Late return fine: ₹10 per day
- Automatic overdue status update
- Real-time availability tracking

## Getting Started

1. Click anywhere on the page to start
2. Register a new account or login with demo credentials
3. Admins can add and manage books
4. Users can browse and borrow books
5. Track borrows and return books on time to avoid fines

## Design System

- **Primary Color**: Blue (#3b82f6)
- **Font**: Poppins
- **Border Radius**: 12px
- **Shadows**: Soft, layered shadows
- **Theme**: Light mode with dark mode toggle

## Notes

This is a demo application with simulated backend functionality. All data is stored in browser localStorage and will persist across sessions. In a production environment, this would connect to a real backend API with a database.
