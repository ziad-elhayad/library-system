'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html>
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center bg-[#f4f7f6]">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 mb-6">
            <AlertTriangle className="h-8 w-8 text-amber-600" />
          </div>
          <h1 className="text-2xl font-bold text-[#0f1f1c] mb-2">Something went wrong</h1>
          <p className="text-[#64756f] mb-6 max-w-md">{error.message || 'An unexpected error occurred.'}</p>
          <button
            onClick={reset}
            className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-700"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
