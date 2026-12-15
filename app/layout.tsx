import type { Metadata } from "next";
import { Poppins, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Download videos from supported links",
    template: "%s — Reel",
  },
  description:
    "Paste a video link to see available formats. No Reel account needed; some sites and links aren't supported.",
  icons: {
    icon: "/favicon.ico",
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Download videos from supported links",
    description: "See which formats are available for a video link. No Reel account needed.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Download videos from supported links",
    description: "See which formats are available for a video link. No Reel account needed.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${mono.variable}`}>
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
