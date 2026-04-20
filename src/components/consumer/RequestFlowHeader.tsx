"use client";

import Link from "next/link";

/** Thumbtack-style header: back, title, optional "Change search", progress bar, close */
export function RequestFlowHeader({
  title,
  showChangeSearch,
  onBack,
  onChangeSearch,
  progressPercent,
  requestUrl,
}: {
  title: string;
  showChangeSearch?: boolean;
  onBack: () => void;
  onChangeSearch?: () => void;
  progressPercent: number;
  requestUrl: string;
}) {
  return (
    <header className="mb-6">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
          aria-label="Back"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="min-w-0 flex-1 text-center">
          <h1 className="truncate text-lg font-semibold text-gray-900">{title}</h1>
          {showChangeSearch && (
            <button
              type="button"
              onClick={onChangeSearch}
              className="text-sm font-medium text-[var(--ally-accent)] underline hover:no-underline"
            >
              Change search
            </button>
          )}
        </div>
        <Link
          href={requestUrl}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
          aria-label="Close"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </Link>
      </div>
      <div
        className="mt-2 h-0.5 w-full overflow-hidden rounded-full bg-gray-200"
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full bg-[var(--ally-primary)] transition-[width] duration-300 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
        />
      </div>
    </header>
  );
}
