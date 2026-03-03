import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { getBorrowsByUserId, returnBorrow, updateOverdueBorrows } from '../utils/storage';
import { Borrow } from '../types';
import { toast } from 'sonner';
import { BookOpen, Clock } from 'lucide-react';

export default function MyBorrowsPage() {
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
  const returnedBorrows = borrows.filter((b) => b.status === 'returned');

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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Borrows</h1>
        <p className="text-gray-600">Manage your borrowed books and view history</p>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="active">
            Active ({activeBorrows.length})
          </TabsTrigger>
          <TabsTrigger value="history">
            History ({returnedBorrows.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle>Currently Borrowed</CardTitle>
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
                        className={`p-5 rounded-lg border-2 ${
                          isOverdue
                            ? 'border-red-200 bg-red-50'
                            : daysUntilDue <= 3
                            ? 'border-orange-200 bg-orange-50'
                            : 'border-gray-200 bg-white'
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex-1">
                            <h4 className="text-lg font-semibold text-gray-900">
                              {borrow.bookTitle}
                            </h4>
                            <div className="mt-3 space-y-2">
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Clock className="h-4 w-4" />
                                <span>Borrowed: {formatDate(borrow.borrowDate)}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Clock className="h-4 w-4" />
                                <span>Due: {formatDate(borrow.dueDate)}</span>
                              </div>
                            </div>
                            {isOverdue ? (
                              <div className="mt-3 flex items-center gap-2">
                                <span className="px-3 py-1 bg-red-600 text-white text-sm font-medium rounded-full">
                                  Overdue by {Math.abs(daysUntilDue)} days
                                </span>
                                <span className="text-sm text-red-600">
                                  Fine: ₹{Math.abs(daysUntilDue) * 10}
                                </span>
                              </div>
                            ) : daysUntilDue <= 3 ? (
                              <div className="mt-3">
                                <span className="px-3 py-1 bg-orange-600 text-white text-sm font-medium rounded-full">
                                  Due in {daysUntilDue} {daysUntilDue === 1 ? 'day' : 'days'}
                                </span>
                              </div>
                            ) : (
                              <div className="mt-3">
                                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                                  {daysUntilDue} days remaining
                                </span>
                              </div>
                            )}
                          </div>
                          <Button onClick={() => handleReturn(borrow.id)}>
                            Return Book
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg mb-2">No active borrows</p>
                  <p className="text-sm">Browse books to start borrowing</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle>Borrow History</CardTitle>
            </CardHeader>
            <CardContent>
              {returnedBorrows.length > 0 ? (
                <div className="space-y-4">
                  {returnedBorrows.map((borrow) => (
                    <div
                      key={borrow.id}
                      className="p-5 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-900">
                            {borrow.bookTitle}
                          </h4>
                          <div className="mt-3 space-y-1 text-sm text-gray-600">
                            <div>Borrowed: {formatDate(borrow.borrowDate)}</div>
                            <div>Due: {formatDate(borrow.dueDate)}</div>
                            <div>
                              Returned:{' '}
                              {borrow.returnDate && formatDate(borrow.returnDate)}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                            Returned
                          </span>
                          {borrow.fine && borrow.fine > 0 && (
                            <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                              Fine: ₹{borrow.fine}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg">No borrow history</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
