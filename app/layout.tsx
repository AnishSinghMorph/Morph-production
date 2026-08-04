import type { Metadata } from "next";
import "./globals.css";
import "@/styles/legacy/master3860.css";
import SmoothScroll from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: "Morph Productions",
  description:
    "Discover Morph Productions, a cutting-edge film and technology company specializing in commercial films, corporate videos, immersive experiences, and innovative storytelling. Redefining creativity since 2009.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://morph-production.s3.ap-south-1.amazonaws.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://morph-production.s3.ap-south-1.amazonaws.com" />
      </head>
      {/* suppressHydrationWarning: browser extensions (Grammarly etc.) inject
          attributes onto <body> before React hydrates; harmless mismatch. */}
      <body suppressHydrationWarning>
        <SmoothScroll />
        <div id="pag-wrapper">{children}</div>
      </body>
    </html>
  );
}
