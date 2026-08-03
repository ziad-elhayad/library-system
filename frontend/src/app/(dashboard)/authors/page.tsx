'use client';

import { useEffect, useState, useCallback, FormEvent } from 'react';
import { Plus, Search, Pencil, Trash2, UserRound } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState, TableSkeleton } from '@/components/ui/EmptyState';
import { authorsApi } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import type { Author, Pagination as PaginationType } from '@/types';

const emptyForm = { fullName: '', nationality: '', biography: '' };

export default function AuthorsPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Author | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const fetchAuthors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authorsApi.getAll({ search, page, limit: 10 });
      setAuthors(res.data.authors);
      setPagination(res.data.pagination);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to load authors', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, page, toast]);

  useEffect(() => {
    fetchAuthors();
  }, [fetchAuthors]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (author: Author) => {
    setEditing(author);
    setForm({
      fullName: author.fullName,
      nationality: author.nationality || '',
      biography: author.biography || '',
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      setFormErrors({ fullName: 'Full name is required (min 2 characters)' });
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await authorsApi.update(editing.id, form);
        toast('Author updated successfully');
      } else {
        await authorsApi.create(form);
        toast('Author created successfully');
      }
      setModalOpen(false);
      fetchAuthors();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await authorsApi.delete(deleteId);
      toast('Author deleted successfully');
      setDeleteId(null);
      fetchAuthors();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to delete', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout title="Authors">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative flex-1 max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search authors..."
              className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
            />
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> Add Author
          </Button>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
          {loading ? (
            <div className="p-5"><TableSkeleton cols={4} /></div>
          ) : authors.length === 0 ? (
            <EmptyState
              icon={UserRound}
              title="No authors found"
              description="Add your first author to get started"
              action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Author</Button>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Nationality</th>
                    <th>Books</th>
                    <th>Biography</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {authors.map((author) => (
                    <tr key={author.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300 text-sm font-bold">
                            {author.fullName.charAt(0)}
                          </div>
                          <span className="font-medium">{author.fullName}</span>
                        </div>
                      </td>
                      <td>{author.nationality || '—'}</td>
                      <td>{author._count?.books ?? 0}</td>
                      <td className="max-w-xs truncate text-[var(--text-muted)]">
                        {author.biography || '—'}
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openEdit(author)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setDeleteId(author.id)}>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Author' : 'Add Author'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input id="fullName" label="Full Name" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} error={formErrors.fullName} />
          <Input id="nationality" label="Nationality" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} />
          <Textarea id="biography" label="Biography" value={form.biography} onChange={(e) => setForm({ ...form, biography: e.target.value })} />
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
        title="Delete Author"
        message="Are you sure you want to delete this author? Authors with books cannot be deleted."
        loading={deleting}
        confirmLabel="Delete"
      />
    </DashboardLayout>
  );
}
