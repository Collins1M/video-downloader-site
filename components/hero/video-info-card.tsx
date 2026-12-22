import type { VideoInfo, FormatOption } from "@video-downloader/types";
import { formatDuration, getHighResThumbnail } from "@/lib/format";
import { getBrandTheme } from "@/lib/theme";

export function VideoInfoCard({
  video,
  itemIndex,
  formats,
  onClick,
  onThumbnailClick,
}: {
  video: VideoInfo;
  itemIndex?: number;
  formats?: FormatOption[];
  onClick?: () => void;
  onThumbnailClick?: (video: VideoInfo) => void;
}) {
  const brandTheme = getBrandTheme(video.platform || video.source);
  const isVideo =
    video.duration > 0 ||
    (formats ? formats.some((f) => f.type === "video" || f.type === "gif") : true);
  const thumbUrl = getHighResThumbnail(video.thumbnail, video.source);

  let cardStyle: React.CSSProperties = {};
  if (brandTheme.gradient) {
    cardStyle = {
      background: brandTheme.gradient,
      boxShadow: brandTheme.glowShadow,
      borderColor: brandTheme.borderColor || "rgba(255,255,255,0.12)",
    };
  }

  const labelStyle: React.CSSProperties = {
    color: brandTheme.primary,
  };

  const handleThumbClick = (e: React.MouseEvent) => {
    if (onThumbnailClick) {
      e.stopPropagation();
      onThumbnailClick(video);
    }
  };

  return (
    <div
      style={cardStyle}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={`relative flex animate-fade-up flex-col gap-4 rounded-xl border border-line bg-surface p-4 transition-colors sm:p-5 ${
        onClick ? "cursor-pointer hover:border-amber/50" : ""
      }`}
    >
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: brandTheme.primary }}
          />

          <p style={labelStyle} className="text-xs font-semibold uppercase tracking-wider">
            {brandTheme.badgeLabel || `Detected on ${video.source}`}
          </p>
        </div>

        {itemIndex !== undefined && (
          <span className="rounded-full bg-surface-raised px-2 py-0.5 text-xs text-ink-muted">
            {isVideo ? `Video ${itemIndex + 1}` : `Photo ${itemIndex + 1}`}
          </span>
        )}
      </div>

      <div className="flex gap-4 sm:gap-5">
        <div
          onClick={handleThumbClick}
          className={`group relative ${isVideo ? "aspect-video" : "aspect-square"} w-28 flex-none overflow-hidden rounded-lg bg-surface-raised sm:w-40 ${
            onThumbnailClick ? "cursor-pointer hover:ring-2 hover:ring-amber/50 transition-all" : ""
          }`}
        >
          {video.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbUrl}
              alt=""
              referrerPolicy="no-referrer"
              onError={(e) => {
                const img = e.currentTarget;
                if (img.dataset.fallback !== "1" && video.thumbnail && img.src !== video.thumbnail) {
                  img.dataset.fallback = "1";
                  img.src = video.thumbnail;
                }
              }}
              className="h-full w-full object-contain bg-black/20 group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-mono text-xs text-ink-muted">
              No preview
            </div>
          )}
          <span className="absolute bottom-1 right-1 rounded bg-void/80 px-1.5 py-0.5 font-mono text-[10px] tabular text-ink">
            {video.duration > 0 ? formatDuration(video.duration) : isVideo ? "Video" : "Photo"}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-display text-base font-medium leading-snug sm:text-lg">
            {video.title}
          </h3>
        </div>
      </div>
    </div>
  );
}
