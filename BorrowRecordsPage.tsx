import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { getAllBorrows, updateOverdueBorrows } from '../utils/storage';
import { Borrow } from '../types';
import { Search } from 'lucide-react';

export default function BorrowRecordsPage() {
  const [borrows, setBorrows] = useState<Borrow[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    updateOverdueBorrows();
    const allBorrows = getAllBorrows();
    setBorrows(allBorrows.reverse());
  }, []);

  const filteredBorrows = borrows.filter((borrow) => {
    const matchesSearch =
      borrow.bookTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      borrow.userName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || borrow.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      borrowed: 'bg-blue-100 text-blue-800',
      returned: 'bg-green-100 text-green-800',
      overdue: 'bg-red-100 text-red-800',
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Borrow Records</h1>
        <p className="text-gray-600">View all borrowing history and current borrows</p>
      </div>

      <Card className="shadow-lg border-0">
        <CardHeader>
          <CardTitle>All Borrow Records</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by book title or user name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="borrowed">Borrowed</option>
              <option value="returned">Returned</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>

          {/* Table */}
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Book Title</TableHead>
                  <TableHead>Borrower</TableHead>
                  <TableHead>Borrow Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Return Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Fine</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBorrows.length > 0 ? (
                  filteredBorrows.map((borrow) => (
                    <TableRow key={borrow.id}>
                      <TableCell className="font-medium">{borrow.bookTitle}</TableCell>
                      <TableCell>{borrow.userName}</TableCell>
                      <TableCell>{formatDate(borrow.borrowDate)}</TableCell>
                      <TableCell>{formatDate(borrow.dueDate)}</TableCell>
                      <TableCell>
                        {borrow.returnDate ? formatDate(borrow.returnDate) : '-'}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(
                            borrow.status
                          )}`}
                        >
                          {borrow.status.charAt(0).toUpperCase() + borrow.status.slice(1)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {borrow.fine ? `₹${borrow.fine}` : '-'}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      No borrow records found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
