import type { Metadata } from "next";
import { Newsreader } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import LandscapeBackdrop from "@/components/landscape/landscape-backdrop";

// A serif with old-style numerals (enabled in globals.css) to suit the paper look.
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-serif", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Anikhet Mulky",
  description:
    "Software engineer at Clover Labs building AI products: agents and the evals that check they work. Projects, writing and telescope photos.",
};

/**
 * Sets <html data-theme> before first paint so there is no flash of the wrong theme.
 * Order: saved choice ("theme", or the older "editorial-theme" key), then the system setting.
 */
const THEME_SCRIPT = `try{var s=localStorage.getItem("theme");if(!s){var o=localStorage.getItem("editorial-theme");s=o==="night"?"dark":o==="day"?"light":null}if(!s){s=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=s==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={newsreader.variable}>
      <body className="font-serif antialiased">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <LandscapeBackdrop />
        {/* Positioned after the backdrop, so the content paints above it. */}
        <div className="relative">{children}</div>
        <Analytics />
      </body>
    </html>
  );
}
