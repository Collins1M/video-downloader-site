export interface GalleryDownloadProgressState {
  current: number;
  total: number;
  status: string;
  isDownloading?: boolean;
}

export function GalleryDownloadProgress({ progress }: { progress: GalleryDownloadProgressState }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-5 flex items-start justify-between gap-4 border-y border-line py-4"
    >
      <div>
        <p className="font-medium">{progress.isDownloading ? "Downloading items" : "Download summary"}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">{progress.status}</p>
      </div>
      <p className="flex-none text-sm tabular text-ink-muted">
        {progress.current} of {progress.total}
      </p>
    </div>
  );
}
