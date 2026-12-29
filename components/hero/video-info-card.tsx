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

  console.log("[VideoInfoCard] Render card:", {
    title: video.title,
    thumbnail: video.thumbnail,
    thumbUrl,
    videoUrl: (video as any).videoUrl,
  });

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
      className={`glass-card relative flex animate-fade-up flex-col gap-4 rounded-2xl p-5 transition-all sm:p-6 ${
        onClick ? "cursor-pointer hover:border-amber/50 hover:shadow-xl" : ""
      }`}
    >
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2.5">
          <span
            className="h-2.5 w-2.5 rounded-full shadow-sm"
            style={{ background: brandTheme.primary }}
          />

          <p style={labelStyle} className="font-mono text-xs font-semibold uppercase tracking-widest">
            {brandTheme.badgeLabel || `Detected on ${video.source}`}
          </p>
        </div>

        {itemIndex !== undefined && (
          <span className="rounded-full bg-surface-raised px-3 py-1 font-mono text-xs text-ink-muted">
            {isVideo ? `Video ${itemIndex + 1}` : `Photo ${itemIndex + 1}`}
          </span>
        )}
      </div>

      <div className="flex gap-4 sm:gap-6">
        <div
          onClick={handleThumbClick}
          className={`group relative ${isVideo ? "aspect-video" : "max-h-44"} w-32 flex-none overflow-hidden rounded-xl bg-surface-raised sm:w-44 ${
            onThumbnailClick ? "cursor-pointer hover:ring-2 hover:ring-amber/60 transition-all shadow-md" : ""
          }`}
        >
          {video.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbUrl}
              alt=""
              referrerPolicy="no-referrer"
              onLoad={(e) => {
                const img = e.currentTarget;
                console.log(`[VideoInfoCard Image Dimensions] ${img.naturalWidth}x${img.naturalHeight} | src: ${img.currentSrc}`);
              }}
              onError={(e) => {
                const img = e.currentTarget;
                if (img.dataset.fallback !== "1" && video.thumbnail && img.src !== video.thumbnail) {
                  img.dataset.fallback = "1";
                  img.src = video.thumbnail;
                }
              }}
              className="h-full w-full object-contain bg-black/30 group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-mono text-xs text-ink-muted">
              No preview
            </div>
          )}
          {onThumbnailClick && (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity group-hover:opacity-100">
              <span className="rounded-md bg-void/85 px-2.5 py-1 font-mono text-[11px] font-medium text-ink backdrop-blur-sm">
                Preview
              </span>
            </span>
          )}
          <span className="absolute bottom-2 right-2 rounded-md bg-void/85 px-2 py-0.5 font-mono text-[11px] tabular text-ink backdrop-blur-sm">
            {video.duration > 0 ? formatDuration(video.duration) : isVideo ? "Video" : "Photo"}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug tracking-tight sm:text-lg">
            {video.title}
          </h3>
        </div>
      </div>
    </div>
  );
}
