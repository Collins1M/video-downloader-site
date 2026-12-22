"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AnalyzeResponse,
  FormatOption,
  JobStatusResponse,
  CreateDownloadResponse,
  AnalyzedVideoItem,
  VideoInfo,
} from "@video-downloader/types";
import { analyzeVideo, createDownload, cancelJob } from "@/lib/api";
import { getJobFileUrl, getJobEventsUrl, ApiError } from "@/lib/api-shared";
import { captureClientError } from "@/lib/sentry";
import { UrlInputForm } from "./url-input-form";
import { AnalyzingState } from "./analyzing-state";
import { VideoInfoCard } from "./video-info-card";
import { FormatList } from "./format-list";
import { DownloadProgress } from "./download-progress";
import { GalleryDownloadProgress, type GalleryDownloadProgressState } from "./gallery-download-progress";
import { GalleryResults } from "./gallery-results";
import { AgeConsentModal } from "./age-consent-modal";
import { AuthConsentModal } from "./auth-consent-modal";
import { MediaPreviewModal } from "./media-preview-modal";
import { useTheme } from "@/components/theme-provider";

type Flow =
  | { step: "idle" }
  | { step: "analyzing" }
  | { step: "analyzed"; result: AnalyzeResponse }
  | { step: "error"; message: string }
  | { step: "starting-download"; formatLabel: string }
  | {
      step: "downloading";
      jobId: string;
      progress: number;
      formatLabel: string;
      phase: "processing" | "sending";
    }
  | { step: "download-error"; message: string };

export function DownloaderPanel() {
  const [url, setUrl] = useState("");
  const [flow, setFlow] = useState<Flow>({ step: "idle" });
  const [showAgeConsentModal, setShowAgeConsentModal] = useState(false);
  const [showAuthConsentModal, setShowAuthConsentModal] = useState(false);
  const [previewMedia, setPreviewMedia] = useState<(VideoInfo & { videoUrl?: string; formats?: FormatOption[] }) | null>(null);
  const [batchProgress, setBatchProgress] = useState<GalleryDownloadProgressState | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const lastResultRef = useRef<AnalyzeResponse | null>(null);
  const ageConsentRef = useRef(false);

  const { theme, setThemeFromSource } = useTheme();

  const stopStreaming = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  useEffect(() => stopStreaming, [stopStreaming]);

  async function downloadFileBlob(jobId: string, defaultFilename: string = "download") {
    const fileUrl = getJobFileUrl(jobId);
    const response = await fetch(fileUrl, { credentials: "include" });
    if (!response.ok) {
      throw new Error(`File fetch failed with status ${response.status}`);
    }

    let filename = defaultFilename;
    const disposition = response.headers.get("Content-Disposition");
    if (disposition && disposition.includes("filename=")) {
      const match = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(disposition);
      if (match && match[1]) {
        filename = match[1].replace(/['"]/g, "").trim();
      }
    }

    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10_000);
  }

  function executeDownloadJob(
    targetUrl: string,
    formatId: string,
    onProgress?: (progress: number) => void,
  ): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        const result = await createDownload(targetUrl, formatId, ageConsentRef.current);
        if ("message" in result) {
          reject(new Error(result.message));
          return;
        }

        const { jobId } = result as CreateDownloadResponse;
        const eventsUrl = getJobEventsUrl(jobId);
        const source = new EventSource(eventsUrl, { withCredentials: true });

        source.onmessage = async (event) => {
          try {
            const status: JobStatusResponse = JSON.parse(event.data);

            if (status.status === "completed") {
              source.close();
              try {
                await downloadFileBlob(jobId);
                onProgress?.(100);
                resolve();
              } catch (dlErr) {
                reject(dlErr);
              }
              return;
            }

            if (status.status === "failed") {
              source.close();
              reject(new Error(status.error ?? "Download processing failed"));
              return;
            }

            if (status.status === "cancelled") {
              source.close();
              reject(new Error("Download cancelled"));
              return;
            }

            if (status.progress !== undefined) {
              onProgress?.(Math.min(99, status.progress));
            }
          } catch (parseErr) {
            source.close();
            reject(parseErr);
          }
        };

        source.onerror = () => {
          if (source.readyState === EventSource.CLOSED) {
            source.close();
            reject(new Error("Connection closed"));
          }
        };
      } catch (err) {
        reject(err);
      }
    });
  }

  async function handleAnalyze(ageConsent: boolean = false) {
    setShowAgeConsentModal(false);
    setShowAuthConsentModal(false);
    ageConsentRef.current = ageConsent;
    setFlow({ step: "analyzing" });

    try {
      const result = await analyzeVideo(url.trim(), ageConsent);

      if ("message" in result) {
        if (result.code === "AGE_VERIFICATION_REQUIRED") {
          setShowAgeConsentModal(true);
          setFlow({ step: "idle" });
        } else if (result.code === "AUTHENTICATION_REQUIRED") {
          setShowAuthConsentModal(true);
          setFlow({ step: "idle" });
        } else if (result.code === "UNSUPPORTED_SOURCE" && result.message.toLowerCase().includes("photo")) {
          setFlow({
            step: "error",
            message: "Photo posts from this source aren't supported yet. Try a video link instead.",
          });
        } else {
          setFlow({ step: "error", message: result.message });
        }
      } else {
        const analyzeRes = result as AnalyzeResponse;
        lastResultRef.current = analyzeRes;
        setThemeFromSource(analyzeRes.video.source || analyzeRes.video.platform);
        setFlow({ step: "analyzed", result: analyzeRes });
      }
    } catch (err) {
      setFlow({ step: "error", message: friendlyMessage(err) });
    }
  }

  async function handleSelectFormat(format: FormatOption, itemUrl?: string) {
    const formatLabel =
      format.type === "video"
        ? `${format.resolution} ${format.container.toUpperCase()}`
        : format.type === "gif"
          ? `${format.resolution} Animated GIF`
          : format.type === "image"
            ? `${format.resolution || "HD"} Image`
            : `${format.bitrateKbps} kbps ${format.container.toUpperCase()}`;

    const targetUrl = itemUrl || url.trim();
    setFlow({ step: "starting-download", formatLabel });

    try {
      const result = await createDownload(targetUrl, format.id, ageConsentRef.current);
      if ("message" in result) {
        setFlow({ step: "download-error", message: result.message });
        return;
      }

      const { jobId } = result as CreateDownloadResponse;
      setFlow({ step: "downloading", jobId, progress: 0, formatLabel, phase: "processing" });

      const eventsUrl = getJobEventsUrl(jobId);
      const source = new EventSource(eventsUrl, { withCredentials: true });
      eventSourceRef.current = source;

      source.onmessage = async (event) => {
        let status: JobStatusResponse;
        try {
          status = JSON.parse(event.data);
        } catch (err) {
          stopStreaming();
          setFlow({ step: "download-error", message: friendlyMessage(err) });
          return;
        }

        if (status.status === "completed") {
          stopStreaming();
          setFlow({ step: "downloading", jobId, progress: 100, formatLabel, phase: "sending" });
          try {
            await downloadFileBlob(jobId);
            setTimeout(() => {
              if (lastResultRef.current) {
                setFlow({ step: "analyzed", result: lastResultRef.current });
              } else {
                setFlow({ step: "idle" });
              }
            }, 1500);
          } catch (dlErr) {
            setFlow({
              step: "download-error",
              message: friendlyMessage(dlErr),
            });
          }
          return;
        }

        if (status.status === "failed") {
          stopStreaming();
          setFlow({ step: "download-error", message: status.error ?? "This download failed. Please try again." });
          return;
        }

        if (status.status === "cancelled") {
          stopStreaming();
          if (lastResultRef.current) {
            setFlow({ step: "analyzed", result: lastResultRef.current });
          } else {
            setFlow({ step: "idle" });
          }
          return;
        }

        if (status.progress !== undefined) {
          setFlow((prev) =>
            prev.step === "downloading" && prev.phase === "processing"
              ? { ...prev, progress: Math.min(99, status.progress) }
              : prev,
          );
        }
      };

      source.onerror = () => {
        if (source.readyState === EventSource.CLOSED) {
          stopStreaming();
          setFlow({ step: "download-error", message: "Lost connection while downloading. Please try again." });
        }
      };
    } catch (err) {
      setFlow({ step: "download-error", message: friendlyMessage(err) });
    }
  }

  async function handleCancel() {
    if (flow.step !== "downloading" || flow.phase === "sending") return;
    stopStreaming();
    try {
      await cancelJob(flow.jobId);
    } catch {
      // Best-effort self-expire
    }
    setFlow({ step: "idle" });
  }

  function handleReset() {
    stopStreaming();
    lastResultRef.current = null;
    setFlow({ step: "idle" });
  }

  async function handleDownloadAll(videos: AnalyzedVideoItem[]) {
    if (batchProgress?.isDownloading) return;

    const items = videos.filter(
      (item): item is AnalyzedVideoItem & { url: string; formats: [FormatOption, ...FormatOption[]] } =>
        Boolean(item.url && item.formats.length > 0),
    );
    const total = items.length;
    if (total === 0) return;
    setBatchProgress({ current: 0, total, status: "Starting downloads...", isDownloading: true });

    let successCount = 0;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const current = i + 1;
      setBatchProgress({
        current,
        total,
        status: `Downloading item ${current} of ${total}...`,
        isDownloading: true,
      });

      try {
        await executeDownloadJob(item.url, item.formats[0].id, (progress) => {
          setBatchProgress({
            current,
            total,
            status:
              progress === 100
                ? `Saved item ${current} of ${total}.`
                : `Preparing item ${current} of ${total} (${progress}%)...`,
            isDownloading: true,
          });
        });
        successCount++;
        // Short pause between file saves so browser download queue processes cleanly
        await new Promise((r) => setTimeout(r, 600));
      } catch (err) {
        setBatchProgress({
          current,
          total,
          status: `Item ${current} failed: ${friendlyMessage(err)}`,
          isDownloading: true,
        });
        await new Promise((r) => setTimeout(r, 1200));
      }
    }

    setBatchProgress({
      current: total,
      total,
      status: `Downloaded ${successCount} of ${total} files.`,
      isDownloading: false,
    });
    setTimeout(() => setBatchProgress(null), 5000);
  }

  return (
    <div className="w-full max-w-2xl">
      {batchProgress && <GalleryDownloadProgress progress={batchProgress} />}

      <AgeConsentModal
        isOpen={showAgeConsentModal}
        onConfirm={() => handleAnalyze(true)}
        onCancel={() => setShowAgeConsentModal(false)}
      />

      <AuthConsentModal
        isOpen={showAuthConsentModal}
        onClose={() => setShowAuthConsentModal(false)}
      />

      <MediaPreviewModal
        isOpen={Boolean(previewMedia)}
        video={previewMedia}
        onClose={() => setPreviewMedia(null)}
      />

      {(flow.step === "idle" || flow.step === "error") && (
        <>
          <UrlInputForm url={url} onUrlChange={setUrl} onSubmit={() => handleAnalyze(false)} disabled={false} themePrimary={theme.primary} />
          {flow.step === "error" && (
            <p role="alert" className="mt-3 text-center text-sm text-amber">{flow.message}</p>
          )}
        </>
      )}

      {flow.step === "analyzing" && <AnalyzingState />}

      {flow.step === "analyzed" && (
        <div className="space-y-6">
          {flow.result.isPlaylist && flow.result.videos && flow.result.videos.length > 1 ? (
            <GalleryResults
              result={{ ...flow.result, videos: flow.result.videos }}
              isDownloading={Boolean(batchProgress?.isDownloading)}
              onDownloadAll={handleDownloadAll}
              onSelectFormat={handleSelectFormat}
              onPreview={(video, formats) => setPreviewMedia({ ...video, formats })}
              themePrimary={theme.primary}
            />
          ) : (
            <>
              <VideoInfoCard
                video={flow.result.video}
                formats={flow.result.formats}
                onThumbnailClick={(v) => setPreviewMedia({ ...v, formats: flow.result.formats })}
              />
              <FormatList formats={flow.result.formats} onSelect={(fmt) => handleSelectFormat(fmt)} disabled={false} />
            </>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="mx-auto block text-sm text-ink-muted transition-colors hover:text-ink"
          >
            Check another link
          </button>
        </div>
      )}

      {flow.step === "starting-download" && (
        <DownloadProgress progress={0} formatLabel={flow.formatLabel} phase="starting" themePrimary={theme.primary} />
      )}

      {flow.step === "downloading" && (
        <DownloadProgress
          progress={flow.progress}
          formatLabel={flow.formatLabel}
          phase={flow.phase}
          onCancel={flow.phase === "processing" ? handleCancel : undefined}
          themePrimary={theme.primary}
        />
      )}

      {flow.step === "download-error" && (
        <div role="alert" className="animate-fade-up rounded-xl border border-line bg-surface p-6 text-center">
          <p className="text-sm text-amber">{flow.message}</p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 text-sm text-ink-muted transition-colors hover:text-ink"
          >
            Try another link
          </button>
        </div>
      )}
    </div>
  );
}

function friendlyMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  captureClientError(err);
  return "Something went wrong. Please try again.";
}