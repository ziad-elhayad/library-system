'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, BookOpen, UserRound, Users, Loader2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { EmptyState } from '@/components/ui/EmptyState';
import { dashboardApi } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import type { SearchResults } from '@/types';

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const initialQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const doSearch = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await dashboardApi.search(q.trim());
      setResults(res.data);
      router.replace(`/search?q=${encodeURIComponent(q.trim())}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Search failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQ) doSearch(initialQ);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total =
    (results?.books.length || 0) +
    (results?.authors.length || 0) +
    (results?.members.length || 0);

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          doSearch(query);
        }}
        className="relative max-w-2xl"
      >
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--text-muted)]" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by book title, author, ISBN, category, or member name..."
          className="w-full h-12 rounded-2xl border border-[var(--border)] bg-[var(--surface)] pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 shadow-sm"
          autoFocus
        />
      </form>

      {loading && (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
        </div>
      )}

      {!loading && searched && total === 0 && (
        <EmptyState
          icon={Search}
          title="No results found"
          description={`Nothing matched "${query}". Try a different search term.`}
        />
      )}

      {!loading && results && total > 0 && (
        <div className="space-y-6 animate-fade-up">
          <p className="text-sm text-[var(--text-muted)]">
            Found <span className="font-semibold text-[var(--text)]">{total}</span> results
          </p>

          {results.books.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-sm font-semibold mb-3">
                <BookOpen className="h-4 w-4 text-[var(--accent)]" /> Books ({results.books.length})
              </h2>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] divide-y divide-[var(--border)]">
                {results.books.map((book) => (
                  <Link
                    key={book.id}
                    href={`/books/${book.id}`}
                    className="flex items-center justify-between px-5 py-3 hover:bg-[var(--surface-2)] transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium">{book.title}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {book.author && 'fullName' in book.author ? book.author.fullName : ''} · {book.isbn} · {book.category}
                      </p>
                    </div>
                    <span className="text-xs text-[var(--text-muted)]">
                      {book.availableCopies}/{book.quantity} avail.
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.authors.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-sm font-semibold mb-3">
                <UserRound className="h-4 w-4 text-violet-500" /> Authors ({results.authors.length})
              </h2>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] divide-y divide-[var(--border)]">
                {results.authors.map((author) => (
                  <Link
                    key={author.id}
                    href="/authors"
                    className="flex items-center gap-3 px-5 py-3 hover:bg-[var(--surface-2)] transition-colors"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300 text-xs font-bold">
                      {author.fullName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{author.fullName}</p>
                      <p className="text-xs text-[var(--text-muted)]">{author.nationality || '—'}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.members.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-sm font-semibold mb-3">
                <Users className="h-4 w-4 text-sky-500" /> Members ({results.members.length})
              </h2>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] divide-y divide-[var(--border)]">
                {results.members.map((member) => (
                  <Link
                    key={member.id}
                    href="/members"
                    className="flex items-center gap-3 px-5 py-3 hover:bg-[var(--surface-2)] transition-colors"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300 text-xs font-bold">
                      {member.fullName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{member.fullName}</p>
                      <p className="text-xs text-[var(--text-muted)]">{member.email}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {!loading && !searched && (
        <EmptyState
          icon={Search}
          title="Search the library"
          description="Find books by title, ISBN, category, authors, or members"
        />
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <DashboardLayout title="Search">
      <Suspense
        fallback={
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
          </div>
        }
      >
        <SearchContent />
      </Suspense>
    </DashboardLayout>
  );
}
