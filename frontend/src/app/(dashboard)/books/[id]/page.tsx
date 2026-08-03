'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { StatusBadge, Skeleton } from '@/components/ui/EmptyState';
import { booksApi } from '@/services/api';
import { formatDate, getImageUrl } from '@/lib/utils';
import { useToast } from '@/context/ToastContext';
import type { Book } from '@/types';

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = Number(params.id);
    if (!id) return;
    booksApi
      .getById(id)
      .then((res) => setBook(res.data))
      .catch((err) => {
        toast(err.message || 'Book not found', 'error');
        router.push('/books');
      })
      .finally(() => setLoading(false));
  }, [params.id, router, toast]);

  return (
    <DashboardLayout title="Book Details">
      <Button variant="ghost" size="sm" onClick={() => router.push('/books')} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Back to Books
      </Button>

      {loading || !book ? (
        <div className="grid md:grid-cols-3 gap-6">
          <Skeleton className="h-80 rounded-2xl" />
          <div className="md:col-span-2 space-y-4">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6 animate-fade-up">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <div className="aspect-[3/4] bg-[var(--surface-2)] flex items-center justify-center">
              {book.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getImageUrl(book.coverImage)!}
                  alt={book.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <BookOpen className="h-16 w-16 text-[var(--text-muted)]" />
              )}
            </div>
          </div>

          <div className="md:col-span-2 space-y-6">
            <div>
              <span className="inline-flex rounded-md bg-[var(--accent)]/10 text-[var(--accent)] px-2.5 py-0.5 text-xs font-medium mb-2">
                {book.category}
              </span>
              <h1
                className="text-2xl font-bold text-[var(--text)]"
                style={{ fontFamily: 'var(--font-fraunces), serif' }}
              >
                {book.title}
              </h1>
              <p className="text-[var(--text-muted)] mt-1">
                by {book.author && 'fullName' in book.author ? book.author.fullName : 'Unknown'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'ISBN', value: book.isbn },
                { label: 'Year', value: book.publishYear || '—' },
                { label: 'Quantity', value: book.quantity },
                { label: 'Available', value: book.availableCopies },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-[var(--surface-2)] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-medium">
                    {item.label}
                  </p>
                  <p className="text-sm font-semibold mt-0.5 font-mono">{item.value}</p>
                </div>
              ))}
            </div>

            {book.description && (
              <div>
                <h3 className="text-sm font-semibold mb-2">Description</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">{book.description}</p>
              </div>
            )}

            {book.borrowings && book.borrowings.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-3">Recent Borrowings</h3>
                <div className="rounded-xl border border-[var(--border)] overflow-hidden">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Member</th>
                        <th>Borrowed</th>
                        <th>Due</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {book.borrowings.map((b) => (
                        <tr key={b.id}>
                          <td>
                            {b.member && 'fullName' in b.member ? b.member.fullName : '—'}
                          </td>
                          <td>{formatDate(b.borrowDate)}</td>
                          <td>{formatDate(b.dueDate)}</td>
                          <td><StatusBadge status={b.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
