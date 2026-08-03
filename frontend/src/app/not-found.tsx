'use client';

import Link from 'next/link';
import { Home, AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-950/50 mb-6">
        <AlertCircle className="h-8 w-8 text-red-600" />
      </div>
      <h1
        className="text-4xl font-bold text-[var(--text)] mb-2"
        style={{ fontFamily: 'var(--font-fraunces), serif' }}
      >
        404
      </h1>
      <p className="text-[var(--text-muted)] mb-6">The page you are looking for does not exist.</p>
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)] transition-colors"
      >
        <Home className="h-4 w-4" /> Go to Dashboard
      </Link>
    </div>
  );
}
