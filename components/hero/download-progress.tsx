"use client";

import { LoaderCircle, X } from "lucide-react";

export function DownloadProgress({
  progress,
  formatLabel,
  phase,
  onCancel,
  themePrimary,
}: {
  progress: number;
  formatLabel: string;
  phase: "starting" | "processing" | "sending";
  onCancel?: () => void;
  themePrimary?: string;
}) {
  const heading =
    phase === "starting"
      ? "Starting your download"
      : phase === "sending"
        ? "Sending the file to your device"
        : "Preparing your file";

  return (
    <div role="status" aria-live="polite" className="animate-fade-up rounded-xl border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">{heading}</p>
          <p className="mt-1 text-sm text-ink-muted">{formatLabel}</p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel download"
            className="rounded-md p-1.5 text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {phase === "sending" ? (
        <div className="mt-6 flex items-center gap-2 text-sm text-ink-muted">
          <LoaderCircle className="h-4 w-4 animate-spin" style={themePrimary ? { color: themePrimary } : undefined} aria-hidden="true" />
          <span>The file is ready. Transferring it now…</span>
        </div>
      ) : phase === "starting" ? (
        <div className="mt-6 flex items-center gap-2 text-sm text-ink-muted">
          <LoaderCircle className="h-4 w-4 animate-spin" style={themePrimary ? { color: themePrimary } : undefined} aria-hidden="true" />
          <span>Adding your request to the queue…</span>
        </div>
      ) : (
        <div className="mt-6">
          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="File preparation progress"
            className="h-2 w-full overflow-hidden rounded-full bg-surface-raised"
          >
            <div
              className="h-full rounded-full transition-[width] duration-500 ease-out"
              style={{
                width: `${Math.max(4, Math.min(100, progress))}%`,
                ...(themePrimary ? { background: themePrimary } : {}),
              }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-sm text-ink-muted">
            <span>Preparing the file…</span>
            <span className="tabular text-ink">{progress}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
