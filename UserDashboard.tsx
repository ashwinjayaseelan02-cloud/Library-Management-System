import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { getBorrowsByUserId, returnBorrow, updateOverdueBorrows } from '../utils/storage';
import { Borrow } from '../types';
import { toast } from 'sonner';
import { BookOpen, Clock, CheckCircle, AlertCircle } from 'lucide-react';

export default function UserDashboard() {
  const { user } = useAuth();
  const [borrows, setBorrows] = useState<Borrow[]>([]);

  useEffect(() => {
    if (user) {
      updateOverdueBorrows();
      loadBorrows();
    }
  }, [user]);

  const loadBorrows = () => {
    if (!user) return;
    const userBorrows = getBorrowsByUserId(user.id);
    setBorrows(userBorrows);
  };

  const activeBorrows = borrows.filter(
    (b) => b.status === 'borrowed' || b.status === 'overdue'
  );
  const borrowHistory = borrows.filter((b) => b.status === 'returned');

  const handleReturn = async (borrowId: string) => {
    try {
      const returned = returnBorrow(borrowId);
      if (returned) {
        if (returned.fine && returned.fine > 0) {
          toast.success(`Book returned! Fine: ₹${returned.fine}`);
        } else {
          toast.success('Book returned successfully!');
        }
        loadBorrows();
      }
    } catch (error) {
      toast.error('Failed to return book');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Dashboard</h1>
        <p className="text-gray-600">Welcome back, {user?.name}!</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-lg border-0">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Currently Borrowed
            </CardTitle>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{activeBorrows.length}</div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-0">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Overdue Books
            </CardTitle>
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-red-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {activeBorrows.filter((b) => b.status === 'overdue').length}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-0">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Borrowed
            </CardTitle>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{borrows.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Currently Borrowed Books */}
      <Card className="shadow-lg border-0">
        <CardHeader>
          <CardTitle>Currently Borrowed Books</CardTitle>
        </CardHeader>
        <CardContent>
          {activeBorrows.length > 0 ? (
            <div className="space-y-4">
              {activeBorrows.map((borrow) => {
                const daysUntilDue = getDaysUntilDue(borrow.dueDate);
                const isOverdue = daysUntilDue < 0;
                return (
                  <div
                    key={borrow.id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 rounded-lg gap-4"
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{borrow.bookTitle}</h4>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <span>Borrowed: {formatDate(borrow.borrowDate)}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          Due: {formatDate(borrow.dueDate)}
                        </span>
                      </div>
                      {isOverdue ? (
                        <div className="mt-2 text-sm text-red-600 font-medium">
                          Overdue by {Math.abs(daysUntilDue)} days
                        </div>
                      ) : daysUntilDue <= 3 ? (
                        <div className="mt-2 text-sm text-orange-600 font-medium">
                          Due in {daysUntilDue} days
                        </div>
                      ) : null}
                    </div>
                    <Button onClick={() => handleReturn(borrow.id)}>Return Book</Button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="h-12 w-12 mx-auto mb-3 text-gray-400" />
              <p>No currently borrowed books</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Borrow History */}
      <Card className="shadow-lg border-0">
        <CardHeader>
          <CardTitle>Borrow History</CardTitle>
        </CardHeader>
        <CardContent>
          {borrowHistory.length > 0 ? (
            <div className="space-y-3">
              {borrowHistory.slice(0, 5).map((borrow) => (
                <div
                  key={borrow.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div>
                    <div className="font-medium text-gray-900">{borrow.bookTitle}</div>
                    <div className="text-sm text-gray-600">
                      Borrowed: {formatDate(borrow.borrowDate)} • Returned:{' '}
                      {borrow.returnDate && formatDate(borrow.returnDate)}
                    </div>
                  </div>
                  {borrow.fine && borrow.fine > 0 && (
                    <div className="text-sm text-red-600 font-medium">
                      Fine: ₹{borrow.fine}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <History className="h-12 w-12 mx-auto mb-3 text-gray-400" />
              <p>No borrow history</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
