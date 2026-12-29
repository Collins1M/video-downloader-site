import { Download } from "lucide-react";
import type { AnalyzeResponse, AnalyzedVideoItem, FormatOption, VideoInfo } from "@video-downloader/types";
import { VideoInfoCard } from "./video-info-card";
import { FormatList } from "./format-list";

export function GalleryResults({
  result,
  isDownloading,
  onDownloadAll,
  onSelectFormat,
  onPreview,
  themePrimary,
}: {
  result: AnalyzeResponse & { videos: AnalyzedVideoItem[] };
  isDownloading: boolean;
  onDownloadAll: (videos: AnalyzedVideoItem[]) => void;
  onSelectFormat: (format: FormatOption, itemUrl?: string) => void;
  onPreview: (video: VideoInfo, formats: FormatOption[]) => void;
  themePrimary?: string;
}) {
  const imageCount = result.videos.filter(
    (v) => v.formats.some((f) => f.type === "image") || v.video.duration === 0,
  ).length;
  const videoCount = result.videos.length - imageCount;
  const count = result.totalVideos || result.videos.length;
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  let collectionLabel = plural(count, "item");
  if (imageCount > 0 && videoCount > 0) {
    collectionLabel = `${plural(imageCount, "photo")}, ${plural(videoCount, "video")}`;
  } else if (imageCount > 0) {
    collectionLabel = plural(imageCount, "photo");
  } else {
    collectionLabel = plural(videoCount, "video");
  }

  const getContrastText = (hex: string): string => {
    let clean = hex.replace("#", "");
    if (clean.length === 3) clean = clean.split("").map((c) => c + c).join("");
    const num = parseInt(clean, 16);
    if (Number.isNaN(num)) return "#0a0a0a";
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.6 ? "#0a0a0a" : "#ffffff";
  };

  const fallbackTitle = imageCount > 0 && videoCount > 0 ? "Media items in this post" : imageCount > 0 ? "Photos in this post" : "Videos in this playlist";

  return (
    <div className="space-y-8">
      <div className="glass-surface flex flex-col items-start justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">{collectionLabel}</p>
          <h2 className="mt-1 font-display text-lg font-semibold text-ink sm:text-xl">
            {result.playlistTitle || fallbackTitle}
          </h2>
        </div>
        <button
          type="button"
          disabled={isDownloading}
          onClick={() => onDownloadAll(result.videos)}
          style={themePrimary ? { background: themePrimary, color: getContrastText(themePrimary) } : undefined}
          className="flex items-center gap-2 rounded-xl bg-amber px-5 py-3 font-display text-sm font-semibold text-void shadow-md transition-opacity hover:opacity-95 disabled:pointer-events-none disabled:opacity-50"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {isDownloading ? "Downloading..." : `Download all (${count} · Best quality)`}
        </button>
      </div>

      {result.videos.map((item, index) => (
        <div key={item.id || index} className="space-y-4 pt-2 first:pt-0">
          <VideoInfoCard
            video={item.video}
            itemIndex={index}
            formats={item.formats}
            onThumbnailClick={(video) => onPreview(video, item.formats)}
          />
          <FormatList
            formats={item.formats}
            onSelect={(format) => onSelectFormat(format, item.url)}
            disabled={false}
          />
        </div>
      ))}
    </div>
  );
}
