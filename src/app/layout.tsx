import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/content/site";
import "./globals.css";

// Fonts are self-hosted (Latin subset, OFL-1.1, from Fontsource) so builds never fetch
// from Google Fonts — that fetch failed intermittently and broke deploys.
const sans = localFont({
  src: [
    { path: "./fonts/space-grotesk-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/space-grotesk-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-grotesk",
});

// next/font's generated fallback is size-adjusted Arial, which is proportional, so mono
// strings change width when the web font swaps in. Courier New shares JetBrains Mono's
// 0.6em advance, so the swap keeps every line the same width (no layout shift).
const mono = localFont({
  src: [
    { path: "./fonts/jetbrains-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/jetbrains-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-jetbrains",
  adjustFontFallback: false,
  fallback: ["Courier New", "monospace"],
});

const title = "Ryan Moody — Software Engineer";
const description = [site.identity.role, ...site.identity.highlights].join(" · ");

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://moody-ryan-portfolio.vercel.app"),
  title,
  description,
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.identity.name,
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0B0C",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
