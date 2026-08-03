'use client';

import { useEffect, useState, useCallback, FormEvent } from 'react';
import Link from 'next/link';
import { Plus, Search, Pencil, Trash2, BookOpen, Eye } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, Textarea } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState, TableSkeleton } from '@/components/ui/EmptyState';
import { booksApi, authorsApi } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { getImageUrl } from '@/lib/utils';
import type { Book, Author, Pagination as PaginationType } from '@/types';

const emptyForm = {
  title: '',
  category: '',
  publishYear: '',
  quantity: '1',
  description: '',
  authorId: '',
};

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [authorFilter, setAuthorFilter] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await booksApi.getAll({
        search,
        category,
        authorId: authorFilter,
        page,
        limit: 10,
      });
      setBooks(res.data.books);
      setPagination(res.data.pagination);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to load books', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, category, authorFilter, page, toast]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  useEffect(() => {
    authorsApi.getAll({ limit: 100 }).then((res) => setAuthors(res.data.authors)).catch(() => {});
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setCoverFile(null);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (book: Book) => {
    setEditing(book);
    setForm({
      title: book.title,
      category: book.category,
      publishYear: book.publishYear?.toString() || '',
      quantity: book.quantity.toString(),
      description: book.description || '',
      authorId: book.authorId.toString(),
    });
    setCoverFile(null);
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.category.trim()) errs.category = 'Category is required';
    if (!form.authorId) errs.authorId = 'Author is required';
    if (!form.quantity || Number(form.quantity) < 1) errs.quantity = 'Quantity must be at least 1';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (coverFile) fd.append('coverImage', coverFile);

      if (editing) {
        await booksApi.update(editing.id, fd);
        toast('Book updated successfully');
      } else {
        await booksApi.create(fd);
        toast('Book created successfully');
      }
      setModalOpen(false);
      fetchBooks();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save book', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await booksApi.delete(deleteId);
      toast('Book deleted successfully');
      setDeleteId(null);
      fetchBooks();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to delete', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout title="Books">
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-wrap gap-2 flex-1 w-full sm:w-auto">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search books..."
                className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
              />
            </div>
            <input
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              placeholder="Filter by category..."
              className="h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 min-w-[160px]"
            />
            <select
              value={authorFilter}
              onChange={(e) => { setAuthorFilter(e.target.value); setPage(1); }}
              className="h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
            >
              <option value="">All Authors</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>{a.fullName}</option>
              ))}
            </select>
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> Add Book
          </Button>
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
          {loading ? (
            <div className="p-5"><TableSkeleton cols={6} /></div>
          ) : books.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No books found"
              description="Add your first book to get started"
              action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Book</Button>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>ISBN</th>
                    <th>Category</th>
                    <th>Author</th>
                    <th>Available</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book) => (
                    <tr key={book.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-8 rounded bg-[var(--surface-2)] overflow-hidden shrink-0 flex items-center justify-center">
                            {book.coverImage ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={getImageUrl(book.coverImage)!} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <BookOpen className="h-4 w-4 text-[var(--text-muted)]" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{book.title}</p>
                            <p className="text-xs text-[var(--text-muted)]">{book.publishYear || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="font-mono text-xs">{book.isbn}</td>
                      <td>
                        <span className="inline-flex rounded-md bg-[var(--surface-2)] px-2 py-0.5 text-xs font-medium">
                          {book.category}
                        </span>
                      </td>
                      <td>{book.author && 'fullName' in book.author ? book.author.fullName : '—'}</td>
                      <td>
                        <span className={book.availableCopies === 0 ? 'text-red-500 font-medium' : ''}>
                          {book.availableCopies}/{book.quantity}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <Link href={`/books/${book.id}`}>
                            <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                          </Link>
                          <Button variant="ghost" size="sm" onClick={() => openEdit(book)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setDeleteId(book.id)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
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

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Book' : 'Add Book'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input id="title" label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={formErrors.title} />
            <Input
              id="category"
              label="Category"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="e.g. Fiction, Science, History"
              error={formErrors.category}
            />
            <Select
              id="authorId"
              label="Author"
              required
              value={form.authorId}
              onChange={(e) => setForm({ ...form, authorId: e.target.value })}
              options={authors.map((a) => ({ value: a.id, label: a.fullName }))}
              placeholder="Select author"
              error={formErrors.authorId}
            />
            <Input id="publishYear" label="Publish Year" type="number" value={form.publishYear} onChange={(e) => setForm({ ...form, publishYear: e.target.value })} />
            <Input id="quantity" label="Quantity" type="number" required min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} error={formErrors.quantity} />
          </div>
          <Textarea id="description" label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div>
            <label className="block text-sm font-medium mb-1.5">Cover Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
              className="w-full text-sm"
            />
            {editing?.coverImage && !coverFile && (
              <p className="text-xs text-[var(--text-muted)] mt-1">Current: {editing.coverImage}</p>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Book"
        message="Are you sure you want to delete this book? This action cannot be undone."
        loading={deleting}
        confirmLabel="Delete"
      />
    </DashboardLayout>
  );
}
