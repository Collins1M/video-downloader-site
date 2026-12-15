"use client";

import { LoaderCircle } from "lucide-react";

export function AnalyzingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex items-start gap-4 rounded-xl border border-line bg-surface px-5 py-6 sm:px-7"
    >
      <LoaderCircle className="mt-0.5 h-5 w-5 flex-none animate-spin text-amber" aria-hidden="true" />
      <div>
        <p className="font-medium">Checking this link</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">
          We&apos;re checking which formats the source makes available. This can take a few seconds.
        </p>
      </div>
    </div>
  );
}
