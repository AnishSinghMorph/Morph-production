import type { Metadata } from "next";
import "./globals.css";
import "@/styles/legacy/master3860.css";
import SmoothScroll from "@/components/SmoothScroll";
import Loader from "@/components/Loader";

/**
 * Runs before first paint, so the loader's visibility is settled by the time
 * anything renders. Deciding this inside the React component instead would
 * paint the loader first and flash it on every repeat page load.
 *
 * The loader is a once-per-visit brand moment, not a progress indicator -
 * sessionStorage survives navigation but clears when the tab closes, so a
 * fresh session sees it again.
 */
const LOADER_BOOT_SCRIPT = `try{document.documentElement.classList.add(sessionStorage.getItem("morphLoaderShown")==="1"?"loader-skip":"is-loading")}catch(e){document.documentElement.classList.add("is-loading")}`;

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
    // suppressHydrationWarning: LOADER_BOOT_SCRIPT below stamps `is-loading` or
    // `loader-skip` onto <html> before React hydrates - that's the whole point
    // of it (the decision has to be made before first paint), so the className
    // mismatch against the server HTML is expected, not a bug. Only affects
    // this element's own attributes, not its subtree.
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://morph-production.s3.ap-south-1.amazonaws.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://morph-production.s3.ap-south-1.amazonaws.com" />
        {/* Both faces are used above the fold on every page. They already have
            font-display: swap, but without this their discovery waits on the
            stylesheet being parsed first. */}
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="/assets/fonts/Nitti.woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="/assets/fonts/Canela-Light-Web.woff2"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: LOADER_BOOT_SCRIPT }} />
        {/* Without JS the loader can never be dismissed, so don't show it. */}
        <noscript>
          <style>{`.loader { display: none; }`}</style>
        </noscript>
      </head>
      {/* suppressHydrationWarning: browser extensions (Grammarly etc.) inject
          attributes onto <body> before React hydrates; harmless mismatch. */}
      <body suppressHydrationWarning>
        <Loader />
        <SmoothScroll />
        <div id="pag-wrapper">{children}</div>
      </body>
    </html>
  );
}
