"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, ExternalLink } from "lucide-react";
import type { VideoInfo, FormatOption } from "@video-downloader/types";
import { getPreviewUrl } from "@/lib/api-shared";

interface MediaPreviewModalProps {
  isOpen: boolean;
  video: (VideoInfo & { videoUrl?: string; formats?: FormatOption[] }) | null;
  onClose: () => void;
}

export function MediaPreviewModal({ isOpen, video, onClose }: MediaPreviewModalProps) {
  const videoKey = (video?.title ?? "") + (video?.thumbnail ?? "") + (video?.videoUrl ?? "");
  const [prevVideoKey, setPrevVideoKey] = useState(videoKey);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  if (videoKey !== prevVideoKey) {
    setPrevVideoKey(videoKey);
    setVideoError(false);
  }

  const isImageSrc = (url?: string) => {
    if (!url) return false;
    const lower = url.toLowerCase();
    return (
      lower.includes("dst-jpg") ||
      lower.includes("dst-png") ||
      lower.includes("regular_photo") ||
      lower.includes(".jpg") ||
      lower.includes(".jpeg") ||
      lower.includes(".png") ||
      lower.includes(".webp")
    );
  };

  const isImageFormat = video?.formats
    ? video.formats.some((f) => f.type === "image")
    : isImageSrc(video?.videoUrl) || isImageSrc(video?.thumbnail);

  const isVideo =
    Boolean(video) &&
    !isImageFormat &&
    !isImageSrc(video?.videoUrl) &&
    (
      Boolean(video?.videoUrl?.match(/\.(mp4|webm|mov|m4v)(\?|$)/i)) ||
      (video?.duration ?? 0) > 0 ||
      (video?.formats ? video.formats.some((f) => f.type === "video" || f.type === "gif") : false)
    );
  const isImage = !isVideo;
  const isHls = video?.previewKind === "hls";

  const playableSrc =
    isOpen && !isImage && video?.videoUrl && !videoError ? getPreviewUrl(video.videoUrl) : undefined;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // HLS: Safari plays it natively; everything else goes through hls.js (loaded on demand).
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !playableSrc || !isHls) return;

    if (el.canPlayType("application/vnd.apple.mpegurl")) {
      el.src = playableSrc;
      return;
    }

    let cancelled = false;
    let hls: { destroy: () => void } | undefined;
    import("hls.js")
      .then(({ default: Hls }) => {
        if (cancelled) return;
        if (!Hls.isSupported()) {
          setVideoError(true);
          return;
        }
        const instance = new Hls({ enableWorker: false });
        hls = instance;
        instance.on(Hls.Events.ERROR, (_event: unknown, data: { fatal?: boolean }) => {
          if (data.fatal) setVideoError(true);
        });
        instance.loadSource(playableSrc);
        instance.attachMedia(el);
      })
      .catch(() => setVideoError(true));

    return () => {
      cancelled = true;
      hls?.destroy();
    };
  }, [playableSrc, isHls]);

  if (!isOpen || !video || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-3 sm:p-6 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative my-auto flex w-full max-h-[90dvh] max-w-4xl lg:max-w-5xl xl:max-w-6xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-none flex items-center justify-between border-b border-line px-5 py-3.5 sm:px-6">
          <h3 className="line-clamp-2 font-display text-sm font-semibold leading-snug text-ink sm:text-base lg:text-lg">
            {video.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex-none ml-4 rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-auto bg-black/50 p-4 sm:p-6 gap-2">
          {playableSrc ? (
            <video
              key={playableSrc}
              ref={videoRef}
              src={isHls ? undefined : playableSrc}
              poster={video.thumbnail || undefined}
              controls
              autoPlay
              muted
              playsInline
              preload="metadata"
              onError={() => {
                console.warn("[MediaPreviewModal] Playback failed; showing thumbnail instead.");
                setVideoError(true);
              }}
              className="max-h-[65dvh] sm:max-h-[70dvh] w-auto max-w-full rounded-xl shadow-2xl bg-black object-contain"
            />
          ) : video.videoUrl || video.thumbnail ? (
            <>
              {!isImage && (
                <p className="mb-2 font-mono text-xs text-amber">
                  {videoError
                    ? "The video couldn't be streamed from the source. Showing the thumbnail instead."
                    : "No browser-playable preview is available for this source. Showing the thumbnail."}
                </p>
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={video.videoUrl || video.thumbnail}
                alt={video.title}
                referrerPolicy="no-referrer"
                onLoad={(e) => {
                  const img = e.currentTarget;
                  console.log(`[MediaPreviewModal Image Dimensions] ${img.naturalWidth}x${img.naturalHeight} | src: ${img.currentSrc}`);
                }}
                className="max-h-[65dvh] sm:max-h-[70dvh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
              />
            </>
          ) : (
            <p className="font-mono text-sm text-ink-muted">No preview available</p>
          )}
        </div>

        {(video.videoUrl || video.thumbnail) && (
          <div className="flex-none flex items-center justify-between border-t border-line bg-surface/90 px-5 py-3 sm:px-6">
            <span className="font-mono text-xs text-ink-muted">
              {isImage ? "Photo Preview" : playableSrc ? "Video Player" : "Thumbnail Preview"}
            </span>
            <a
              href={video.videoUrl || video.thumbnail}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-amber hover:underline"
            >
              Open original <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
