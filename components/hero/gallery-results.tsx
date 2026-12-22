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
  const isImageGallery = result.videos.every(
    (video) => video.formats.some((format) => format.type === "image") || video.video.duration === 0,
  );
  const count = result.totalVideos || result.videos.length;
  const collectionLabel = isImageGallery ? `${count} photos` : `${count} videos`;
  const fallbackTitle = isImageGallery ? "Photos in this post" : "Videos in this playlist";

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start justify-between gap-4 border-y border-line py-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-ink-muted">{collectionLabel}</p>
          <h2 className="mt-1 font-display text-lg font-medium text-ink">
            {result.playlistTitle || fallbackTitle}
          </h2>
        </div>
        <button
          type="button"
          disabled={isDownloading}
          onClick={() => onDownloadAll(result.videos)}
          style={themePrimary ? { background: themePrimary } : undefined}
          className="flex items-center gap-2 rounded-lg bg-amber px-4 py-2.5 text-sm font-medium text-void transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-50"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {isDownloading ? "Downloading..." : `Download all (${count})`}
        </button>
      </div>

      {result.videos.map((item, index) => (
        <div key={item.id || index} className="space-y-4 border-t border-line/60 pt-5 first:border-t-0 first:pt-0">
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
