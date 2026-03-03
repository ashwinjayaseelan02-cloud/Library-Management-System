import { User, Book, Borrow } from '../types';

const STORAGE_KEYS = {
  USERS: 'library_users',
  BOOKS: 'library_books',
  BORROWS: 'library_borrows',
  CURRENT_USER: 'library_current_user',
};

// Utility to get data from localStorage
export const getFromStorage = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

// Utility to save data to localStorage
export const saveToStorage = <T>(key: string, data: T[]): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Initialize with demo admin if no users exist
export const initializeStorage = (): void => {
  const users = getFromStorage<User>(STORAGE_KEYS.USERS);
  if (users.length === 0) {
    const adminUser: User = {
      id: '1',
      name: 'Admin',
      email: 'admin@library.com',
      role: 'admin',
      createdAt: new Date().toISOString(),
    };
    saveToStorage(STORAGE_KEYS.USERS, [adminUser]);
  }
};

// User Management
export const getAllUsers = (): User[] => {
  return getFromStorage<User>(STORAGE_KEYS.USERS);
};

export const getUserByEmail = (email: string): User | undefined => {
  const users = getAllUsers();
  return users.find((user) => user.email === email);
};

export const createUser = (name: string, email: string, role: 'admin' | 'user'): User => {
  const users = getAllUsers();
  const newUser: User = {
    id: Date.now().toString(),
    name,
    email,
    role,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  saveToStorage(STORAGE_KEYS.USERS, users);
  return newUser;
};

export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
};

export const setCurrentUser = (user: User | null): void => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

// Book Management
export const getAllBooks = (): Book[] => {
  return getFromStorage<Book>(STORAGE_KEYS.BOOKS);
};

export const getBookById = (id: string): Book | undefined => {
  const books = getAllBooks();
  return books.find((book) => book.id === id);
};

export const createBook = (bookData: Omit<Book, 'id' | 'createdAt' | 'availableCopies'>): Book => {
  const books = getAllBooks();
  const newBook: Book = {
    ...bookData,
    id: Date.now().toString(),
    availableCopies: bookData.quantity,
    createdAt: new Date().toISOString(),
  };
  books.push(newBook);
  saveToStorage(STORAGE_KEYS.BOOKS, books);
  return newBook;
};

export const updateBook = (id: string, bookData: Partial<Book>): Book | null => {
  const books = getAllBooks();
  const index = books.findIndex((book) => book.id === id);
  if (index === -1) return null;

  books[index] = { ...books[index], ...bookData };
  
  // Update available copies if quantity changed
  if (bookData.quantity !== undefined) {
    const borrowed = books[index].quantity - books[index].availableCopies;
    books[index].availableCopies = bookData.quantity - borrowed;
  }
  
  saveToStorage(STORAGE_KEYS.BOOKS, books);
  return books[index];
};

export const deleteBook = (id: string): boolean => {
  const books = getAllBooks();
  const filtered = books.filter((book) => book.id !== id);
  if (filtered.length === books.length) return false;
  saveToStorage(STORAGE_KEYS.BOOKS, filtered);
  return true;
};

export const updateBookAvailability = (bookId: string, change: number): void => {
  const books = getAllBooks();
  const book = books.find((b) => b.id === bookId);
  if (book) {
    book.availableCopies += change;
    saveToStorage(STORAGE_KEYS.BOOKS, books);
  }
};

// Borrow Management
export const getAllBorrows = (): Borrow[] => {
  return getFromStorage<Borrow>(STORAGE_KEYS.BORROWS);
};

export const getBorrowsByUserId = (userId: string): Borrow[] => {
  const borrows = getAllBorrows();
  return borrows.filter((borrow) => borrow.userId === userId);
};

export const createBorrow = (userId: string, bookId: string): Borrow | null => {
  const user = getAllUsers().find((u) => u.id === userId);
  const book = getBookById(bookId);

  if (!user || !book || book.availableCopies <= 0) return null;

  const borrows = getAllBorrows();
  const borrowDate = new Date();
  const dueDate = new Date(borrowDate);
  dueDate.setDate(dueDate.getDate() + 14); // 14 days borrowing period

  const newBorrow: Borrow = {
    id: Date.now().toString(),
    userId,
    bookId,
    userName: user.name,
    bookTitle: book.title,
    borrowDate: borrowDate.toISOString(),
    dueDate: dueDate.toISOString(),
    status: 'borrowed',
  };

  borrows.push(newBorrow);
  saveToStorage(STORAGE_KEYS.BORROWS, borrows);
  updateBookAvailability(bookId, -1);

  return newBorrow;
};

export const returnBorrow = (borrowId: string): Borrow | null => {
  const borrows = getAllBorrows();
  const borrow = borrows.find((b) => b.id === borrowId);
  
  if (!borrow || borrow.status === 'returned') return null;

  const returnDate = new Date();
  const dueDate = new Date(borrow.dueDate);
  
  // Calculate fine for late return (₹10 per day)
  let fine = 0;
  if (returnDate > dueDate) {
    const daysLate = Math.ceil((returnDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
    fine = daysLate * 10;
  }

  borrow.returnDate = returnDate.toISOString();
  borrow.status = 'returned';
  borrow.fine = fine;

  saveToStorage(STORAGE_KEYS.BORROWS, borrows);
  updateBookAvailability(borrow.bookId, 1);

  return borrow;
};

// Check and update overdue borrows
export const updateOverdueBorrows = (): void => {
  const borrows = getAllBorrows();
  const now = new Date();
  let updated = false;

  borrows.forEach((borrow) => {
    if (borrow.status === 'borrowed' && new Date(borrow.dueDate) < now) {
      borrow.status = 'overdue';
      updated = true;
    }
  });

  if (updated) {
    saveToStorage(STORAGE_KEYS.BORROWS, borrows);
  }
};

export { STORAGE_KEYS };
