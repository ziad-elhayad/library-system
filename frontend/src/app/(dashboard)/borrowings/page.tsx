'use client';

import { useEffect, useState, useCallback, FormEvent } from 'react';
import { Plus, Search, RotateCcw, ArrowLeftRight } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState, TableSkeleton, StatusBadge } from '@/components/ui/EmptyState';
import { borrowingsApi, booksApi, membersApi } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { Borrowing, Book, Member, Pagination as PaginationType } from '@/types';

export default function BorrowingsPage() {
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ memberId: '', bookId: '', dueDate: '' });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [returnId, setReturnId] = useState<number | null>(null);
  const [returning, setReturning] = useState(false);
  const { toast } = useToast();

  const fetchBorrowings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await borrowingsApi.getAll({ search, status, page, limit: 10 });
      setBorrowings(res.data.borrowings);
      setPagination(res.data.pagination);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to load borrowings', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, status, page, toast]);

  useEffect(() => {
    fetchBorrowings();
  }, [fetchBorrowings]);

  useEffect(() => {
    Promise.all([
      booksApi.getAll({ limit: 100 }),
      membersApi.getAll({ limit: 100 }),
    ]).then(([booksRes, membersRes]) => {
      setBooks(booksRes.data.books.filter((b) => b.availableCopies > 0));
      setMembers(membersRes.data.members);
    }).catch(() => {});
  }, [modalOpen]);

  const handleBorrow = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.memberId) errs.memberId = 'Member is required';
    if (!form.bookId) errs.bookId = 'Book is required';
    setFormErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await borrowingsApi.borrow({
        memberId: Number(form.memberId),
        bookId: Number(form.bookId),
        dueDate: form.dueDate || undefined,
      });
      toast('Book borrowed successfully');
      setModalOpen(false);
      setForm({ memberId: '', bookId: '', dueDate: '' });
      fetchBorrowings();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to borrow', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = async () => {
    if (!returnId) return;
    setReturning(true);
    try {
      const res = await borrowingsApi.return(returnId);
      const fine = Number(res.data.fineAmount);
      toast(
        fine > 0
          ? `Book returned. Fine: ${formatCurrency(fine)}`
          : 'Book returned successfully'
      );
      setReturnId(null);
      fetchBorrowings();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to return', 'error');
    } finally {
      setReturning(false);
    }
  };

  return (
    <DashboardLayout title="Borrowings">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-wrap gap-2 flex-1">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search by book or member..."
                className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
              />
            </div>
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
            >
              <option value="">All Status</option>
              <option value="BORROWED">Borrowed</option>
              <option value="RETURNED">Returned</option>
              <option value="OVERDUE">Overdue</option>
            </select>
          </div>
          <Button onClick={() => { setModalOpen(true); setFormErrors({}); }}>
            <Plus className="h-4 w-4" /> Borrow Book
          </Button>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
          {loading ? (
            <div className="p-5"><TableSkeleton cols={6} /></div>
          ) : borrowings.length === 0 ? (
            <EmptyState
              icon={ArrowLeftRight}
              title="No borrowings found"
              description="Issue a book to a member to get started"
              action={<Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Borrow Book</Button>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Member</th>
                    <th>Borrowed</th>
                    <th>Due</th>
                    <th>Returned</th>
                    <th>Fine</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {borrowings.map((b) => (
                    <tr key={b.id}>
                      <td className="font-medium">
                        {b.book && 'title' in b.book ? b.book.title : '—'}
                      </td>
                      <td>
                        {b.member && 'fullName' in b.member ? b.member.fullName : '—'}
                      </td>
                      <td>{formatDate(b.borrowDate)}</td>
                      <td>{formatDate(b.dueDate)}</td>
                      <td>{formatDate(b.returnDate)}</td>
                      <td>
                        {b.status === 'RETURNED'
                          ? formatCurrency(b.fineAmount)
                          : b.currentFine
                          ? formatCurrency(b.currentFine)
                          : '—'}
                      </td>
                      <td><StatusBadge status={b.status} /></td>
                      <td>
                        {(b.status === 'BORROWED' || b.status === 'OVERDUE') && (
                          <Button variant="outline" size="sm" onClick={() => setReturnId(b.id)}>
                            <RotateCcw className="h-3.5 w-3.5" /> Return
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="px-5 pb-4">
            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Borrow Book">
        <form onSubmit={handleBorrow} className="space-y-4">
          <Select
            id="memberId"
            label="Member"
            required
            value={form.memberId}
            onChange={(e) => setForm({ ...form, memberId: e.target.value })}
            options={members.map((m) => ({ value: m.id, label: `${m.fullName} (${m.email})` }))}
            placeholder="Select member"
            error={formErrors.memberId}
          />
          <Select
            id="bookId"
            label="Book"
            required
            value={form.bookId}
            onChange={(e) => setForm({ ...form, bookId: e.target.value })}
            options={books.map((b) => ({
              value: b.id,
              label: `${b.title} (${b.availableCopies} available)`,
            }))}
            placeholder="Select book"
            error={formErrors.bookId}
          />
          <div className="space-y-1.5">
            <label htmlFor="dueDate" className="block text-sm font-medium">
              Due Date <span className="text-[var(--text-muted)] font-normal">(optional, default 14 days)</span>
            </label>
            <input
              id="dueDate"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              min={new Date().toISOString().split('T')[0]}
              className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Borrow</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!returnId}
        onClose={() => setReturnId(null)}
        onConfirm={handleReturn}
        title="Return Book"
        message="Confirm returning this book? Any overdue fine will be calculated automatically."
        loading={returning}
        confirmLabel="Return Book"
        danger={false}
      />
    </DashboardLayout>
  );
}
