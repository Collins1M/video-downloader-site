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
    <section id="download" className="relative isolate w-full overflow-hidden px-4 pb-24 pt-20 sm:px-8 sm:pb-36 sm:pt-32">
      {/* Primary dynamic brand ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[42rem] opacity-80 transition-all duration-700 ease-out"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, rgba(${rgb}, 0.16) 0%, rgba(${rgb}, 0.04) 45%, transparent 75%)`,
        }}
      />
      {/* Secondary soft ambient fill */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-20 h-[30rem] blur-3xl opacity-30"
        style={{
          background: `radial-gradient(circle at 50% 20%, rgba(${rgb}, 0.25), transparent 70%)`,
        }}
      />

      <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
        <h1 className="text-balance font-display text-2xl font-semibold leading-[1.02] tracking-tight sm:text-7xl">
          Save videos, audio, and photos from any link.
        </h1>
        <p className="mt-6 max-w-2xl text-balance text-lg leading-relaxed text-ink-muted sm:text-xl">
          Paste a link to preview and download high-resolution videos, audio streams, and photo carousels in seconds.
        </p>

        <div className="mt-10 w-full max-w-2xl">
          <DownloaderPanel />
        </div>

        <p className="mt-8 max-w-md text-xs leading-relaxed text-ink-muted/70">
          Some links may be restricted. Only download content you own or have permission to save.
        </p>
      </div>
    </section>
  );
}
