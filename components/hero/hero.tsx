"use client";

import { DownloaderPanel } from "./downloader-panel";
import { useTheme } from "@/components/theme-provider";

function hexToRgb(hex: string): string {
  let cleanHex = hex.replace("#", "");
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split("").map((c) => c + c).join("");
  }
  const num = parseInt(cleanHex, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r}, ${g}, ${b}`;
}

export function Hero() {
  const { theme } = useTheme();
  const rgb = hexToRgb(theme.primary);

  return (
    <section id="download" className="relative isolate overflow-hidden px-6 pb-20 pt-16 sm:pb-28 sm:pt-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem]"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, rgba(${rgb}, 0.12), transparent 68%)`,
        }}
      />

      <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
        <p className="mb-5 text-sm text-ink-muted">No Reel account needed</p>

        <h1 className="text-balance font-display text-4xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
          See what&apos;s available from your link.
        </h1>
        <p className="mt-5 max-w-xl text-balance text-base leading-relaxed text-ink-muted sm:text-lg">
          Paste a link to see which video, audio, or image formats the source makes available.
        </p>

        <div className="mt-9 w-full">
          <DownloaderPanel />
        </div>

        <p className="mt-5 max-w-lg text-sm leading-relaxed text-ink-muted/75">
          Some links aren&apos;t supported. Only download content you own or have permission to save.
        </p>
      </div>
    </section>
  );
}
