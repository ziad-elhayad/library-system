'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Users,
  UserRound,
  ArrowLeftRight,
  RotateCcw,
  Package,
  AlertTriangle,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { BorrowChart, CategoryChart } from '@/components/dashboard/Charts';
import { CardSkeleton, StatusBadge } from '@/components/ui/EmptyState';
import { dashboardApi } from '@/services/api';
import { formatDate } from '@/lib/utils';
import { useToast } from '@/context/ToastContext';
import type { DashboardData } from '@/types';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    dashboardApi
      .get()
      .then((res) => setData(res.data))
      .catch((err) => toast(err.message || 'Failed to load dashboard', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  const stats = data?.stats;

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 7 }).map((_, i) => <CardSkeleton key={i} />)
            : (
              <>
                <StatCard title="Total Books" value={stats?.totalBooks ?? 0} icon={BookOpen} color="bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300" delay={0} />
                <StatCard title="Authors" value={stats?.totalAuthors ?? 0} icon={UserRound} color="bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300" delay={50} />
                <StatCard title="Members" value={stats?.totalMembers ?? 0} icon={Users} color="bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300" delay={100} />
                <StatCard title="Borrowed" value={stats?.borrowedBooks ?? 0} icon={ArrowLeftRight} color="bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" delay={150} />
                <StatCard title="Returned" value={stats?.returnedBooks ?? 0} icon={RotateCcw} color="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" delay={200} />
                <StatCard title="Available" value={stats?.availableBooks ?? 0} icon={Package} color="bg-cyan-100 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300" delay={250} />
                <StatCard title="Overdue" value={stats?.overdueBooks ?? 0} icon={AlertTriangle} color="bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300" delay={300} />
              </>
            )}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-4">
          {loading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : (
            <>
              <BorrowChart data={data?.borrowChart || []} />
              <CategoryChart data={data?.categoryDistribution || []} />
            </>
          )}
        </div>

        {/* Recent Activity */}
        <div className="grid lg:grid-cols-2 gap-4">
          {/* Recent Borrows */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
              <h3 className="text-sm font-semibold text-[var(--text)]">Recent Borrow Activity</h3>
              <Link href="/borrowings" className="text-xs font-medium text-[var(--accent)] hover:underline">
                View all
              </Link>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {loading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="px-5 py-3"><div className="h-10 bg-[var(--surface-2)] rounded animate-pulse" /></div>
                  ))
                : data?.recentBorrows?.length === 0
                ? <p className="px-5 py-8 text-center text-sm text-[var(--text-muted)]">No recent activity</p>
                : data?.recentBorrows?.map((b) => (
                    <div key={b.id} className="flex items-center gap-3 px-5 py-3 hover:bg-[var(--surface-2)] transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[var(--text)] truncate">
                          {'title' in (b.book || {}) ? (b.book as { title: string }).title : '—'}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {'fullName' in (b.member || {}) ? (b.member as { fullName: string }).fullName : '—'} · {formatDate(b.borrowDate)}
                        </p>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>
                  ))}
            </div>
          </div>

          {/* Recent Members */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
              <h3 className="text-sm font-semibold text-[var(--text)]">Recent Members</h3>
              <Link href="/members" className="text-xs font-medium text-[var(--accent)] hover:underline">
                View all
              </Link>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {loading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="px-5 py-3"><div className="h-10 bg-[var(--surface-2)] rounded animate-pulse" /></div>
                  ))
                : data?.recentMembers?.length === 0
                ? <p className="px-5 py-8 text-center text-sm text-[var(--text-muted)]">No members yet</p>
                : data?.recentMembers?.map((m) => (
                    <div key={m.id} className="flex items-center gap-3 px-5 py-3 hover:bg-[var(--surface-2)] transition-colors">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)]/10 text-[var(--accent)] text-sm font-bold shrink-0">
                        {m.fullName.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[var(--text)] truncate">{m.fullName}</p>
                        <p className="text-xs text-[var(--text-muted)] truncate">{m.email}</p>
                      </div>
                      <span className="text-xs text-[var(--text-muted)] shrink-0">
                        {formatDate(m.registrationDate)}
                      </span>
                    </div>
                  ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
