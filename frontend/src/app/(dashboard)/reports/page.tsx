'use client';

import { useState } from 'react';
import {
  FileBarChart,
  BookMarked,
  RotateCcw,
  AlertTriangle,
  TrendingUp,
  Users,
  Calendar,
  Loader2,
  Download,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { StatusBadge, EmptyState } from '@/components/ui/EmptyState';
import { BorrowChart } from '@/components/dashboard/Charts';
import { dashboardApi } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { formatDate, formatCurrency, cn } from '@/lib/utils';
import type { ChartData } from '@/types';

const reportTypes = [
  { id: 'borrowed', label: 'Borrowed Books', icon: BookMarked, color: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300' },
  { id: 'returned', label: 'Returned Books', icon: RotateCcw, color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' },
  { id: 'overdue', label: 'Overdue Books', icon: AlertTriangle, color: 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300' },
  { id: 'most-borrowed', label: 'Most Borrowed', icon: TrendingUp, color: 'bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300' },
  { id: 'active-members', label: 'Active Members', icon: Users, color: 'bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300' },
  { id: 'monthly', label: 'Monthly Stats', icon: Calendar, color: 'bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300' },
];

export default function ReportsPage() {
  const [active, setActive] = useState<string | null>(null);
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const loadReport = async (type: string) => {
    setActive(type);
    setLoading(true);
    setData(null);
    try {
      const res = await dashboardApi.reports(type);
      setData(res.data);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to load report', 'error');
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      toast('No data to export', 'warning');
      return;
    }
    // Simple CSV export for borrowing-like reports
    try {
      const rows = data as Record<string, unknown>[];
      let csv = '';

      if (active === 'monthly') {
        csv = 'Month,Borrowed,Returned\n';
        (rows as unknown as ChartData[]).forEach((r) => {
          csv += `${r.month},${r.borrowed},${r.returned}\n`;
        });
      } else if (active === 'most-borrowed') {
        csv = 'Title,Author,ISBN,Borrow Count\n';
        rows.forEach((r) => {
          const book = r.book as { title?: string; isbn?: string; author?: { fullName?: string } } | null;
          csv += `"${book?.title || ''}","${book?.author?.fullName || ''}","${book?.isbn || ''}",${r.borrowCount}\n`;
        });
      } else if (active === 'active-members') {
        csv = 'Name,Email,Phone,Active Borrows\n';
        rows.forEach((r) => {
          const m = r.member as { fullName?: string; email?: string; phone?: string } | null;
          csv += `"${m?.fullName || ''}","${m?.email || ''}","${m?.phone || ''}",${r.activeBorrows}\n`;
        });
      } else {
        csv = 'Book,Member,Borrow Date,Due Date,Status,Fine\n';
        rows.forEach((r) => {
          const book = r.book as { title?: string } | null;
          const member = r.member as { fullName?: string } | null;
          csv += `"${book?.title || ''}","${member?.fullName || ''}","${r.borrowDate || ''}","${r.dueDate || ''}","${r.status || ''}","${r.fineAmount || 0}"\n`;
        });
      }

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report-${active}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Report exported');
    } catch {
      toast('Export failed', 'error');
    }
  };

  return (
    <DashboardLayout title="Reports">
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {reportTypes.map((rt) => {
            const Icon = rt.icon;
            return (
              <button
                key={rt.id}
                onClick={() => loadReport(rt.id)}
                className={cn(
                  'flex items-center gap-3 rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md',
                  active === rt.id
                    ? 'border-[var(--accent)] bg-[var(--accent)]/5 shadow-sm'
                    : 'border-[var(--border)] bg-[var(--surface)]'
                )}
              >
                <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', rt.color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium">{rt.label}</span>
              </button>
            );
          })}
        </div>

        {!active && (
          <EmptyState
            icon={FileBarChart}
            title="Select a report"
            description="Choose a report type above to generate insights"
          />
        )}

        {loading && (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
          </div>
        )}

        {!loading && active && data !== null && data !== undefined ? (
          <div className="animate-fade-up space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">
                {reportTypes.find((r) => r.id === active)?.label}
              </h2>
              <Button variant="outline" size="sm" onClick={exportCSV}>
                <Download className="h-4 w-4" /> Export CSV
              </Button>
            </div>

            {active === 'monthly' ? (
              <BorrowChart data={data as ChartData[]} />
            ) : active === 'most-borrowed' ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Title</th>
                      <th>Author</th>
                      <th>ISBN</th>
                      <th>Borrows</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data as { book: { title: string; isbn: string; author?: { fullName: string } }; borrowCount: number }[]).map(
                      (row, i) => (
                        <tr key={i}>
                          <td className="font-mono text-xs">{i + 1}</td>
                          <td className="font-medium">{row.book?.title}</td>
                          <td>{row.book?.author?.fullName || '—'}</td>
                          <td className="font-mono text-xs">{row.book?.isbn}</td>
                          <td className="font-semibold text-[var(--accent)]">{row.borrowCount}</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            ) : active === 'active-members' ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Active Borrows</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data as { member: { fullName: string; email: string; phone?: string }; activeBorrows: number }[]).map(
                      (row, i) => (
                        <tr key={i}>
                          <td className="font-medium">{row.member?.fullName}</td>
                          <td>{row.member?.email}</td>
                          <td>{row.member?.phone || '—'}</td>
                          <td className="font-semibold text-[var(--accent)]">{row.activeBorrows}</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Book</th>
                        <th>Member</th>
                        <th>Borrowed</th>
                        <th>Due</th>
                        {active === 'returned' && <th>Returned</th>}
                        <th>Status</th>
                        {(active === 'returned' || active === 'overdue') && <th>Fine</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {(data as {
                        book?: { title: string };
                        member?: { fullName: string };
                        borrowDate: string;
                        dueDate: string;
                        returnDate?: string;
                        status: string;
                        fineAmount?: number | string;
                      }[]).map((row, i) => (
                        <tr key={i}>
                          <td className="font-medium">{row.book?.title}</td>
                          <td>{row.member?.fullName}</td>
                          <td>{formatDate(row.borrowDate)}</td>
                          <td>{formatDate(row.dueDate)}</td>
                          {active === 'returned' && <td>{formatDate(row.returnDate)}</td>}
                          <td><StatusBadge status={row.status} /></td>
                          {(active === 'returned' || active === 'overdue') && (
                            <td>{formatCurrency(row.fineAmount || 0)}</td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {Array.isArray(data) && data.length === 0 && (
                  <p className="text-center text-sm text-[var(--text-muted)] py-8">No records found</p>
                )}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
