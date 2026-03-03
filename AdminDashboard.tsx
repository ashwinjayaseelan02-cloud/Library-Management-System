import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { BookOpen, Users, Clock, CheckCircle } from 'lucide-react';
import { getAllBooks, getAllUsers, getAllBorrows, updateOverdueBorrows } from '../utils/storage';
import { Book, Borrow } from '../types';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    borrowedBooks: 0,
    availableBooks: 0,
  });
  const [recentActivity, setRecentActivity] = useState<Borrow[]>([]);

  useEffect(() => {
    updateOverdueBorrows();
    loadData();
  }, []);

  const loadData = () => {
    const books = getAllBooks();
    const users = getAllUsers();
    const borrows = getAllBorrows();

    const borrowed = borrows.filter((b) => b.status === 'borrowed' || b.status === 'overdue').length;
    const available = books.reduce((sum, book) => sum + book.availableCopies, 0);

    setStats({
      totalBooks: books.length,
      totalUsers: users.length,
      borrowedBooks: borrowed,
      availableBooks: available,
    });

    setRecentActivity(borrows.slice(-5).reverse());
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's an overview of your library.</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-lg border-0">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Books</CardTitle>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{stats.totalBooks}</div>
            <p className="text-xs text-gray-500 mt-1">Books in collection</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-0">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Users</CardTitle>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="h-5 w-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{stats.totalUsers}</div>
            <p className="text-xs text-gray-500 mt-1">Registered users</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-0">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Borrowed Books</CardTitle>
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="h-5 w-5 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{stats.borrowedBooks}</div>
            <p className="text-xs text-gray-500 mt-1">Currently borrowed</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-0">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Available Books</CardTitle>
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{stats.availableBooks}</div>
            <p className="text-xs text-gray-500 mt-1">Available copies</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="shadow-lg border-0">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.map((borrow) => (
                <div key={borrow.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{borrow.bookTitle}</div>
                    <div className="text-sm text-gray-600">
                      Borrowed by {borrow.userName}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-medium ${
                      borrow.status === 'overdue' ? 'text-red-600' :
                      borrow.status === 'returned' ? 'text-green-600' : 'text-blue-600'
                    }`}>
                      {borrow.status === 'overdue' ? 'Overdue' :
                       borrow.status === 'returned' ? 'Returned' : 'Borrowed'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatDate(borrow.borrowDate)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Clock className="h-12 w-12 mx-auto mb-3 text-gray-400" />
              <p>No recent activity</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
