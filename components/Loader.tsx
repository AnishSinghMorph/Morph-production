"use client";

import { useEffect, useRef } from "react";

// If the page hasn't finished loading within this long, something is
// unusually slow (cold cache, weak connection) - show the loader as a
// fallback. Below this threshold nothing renders at all: the page's own
// content is already server-rendered, so there is nothing to cover it for.
const STALL_THRESHOLD_MS = 1200;

export default function Loader() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loader = ref.current;
    if (!loader) return;

    if (document.readyState === "complete") return;

    const showIfStillLoading = setTimeout(() => {
      if (document.readyState !== "complete") {
        loader.classList.remove("hidden");
      }
    }, STALL_THRESHOLD_MS);

    const hide = () => {
      clearTimeout(showIfStillLoading);
      loader.classList.add("hidden");
    };

    window.addEventListener("load", hide, { once: true });
    return () => {
      clearTimeout(showIfStillLoading);
      window.removeEventListener("load", hide);
    };
  }, []);

  return (
    <div
      className="loader hidden"
      ref={ref}
      style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
    >
      <div className="loader__mark">
        <span className="loader__ring" />
        <span className="loader__dot" />
      </div>
      <style>{`
        .loader__mark {
          position: relative;
          width: 52px;
          height: 52px;
        }
        .loader__ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 2px solid rgba(250, 248, 241, 0.18);
          border-top-color: #faf8f1;
          animation: loader-spin 900ms linear infinite;
        }
        .loader__dot {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 8px;
          height: 8px;
          margin: -4px 0 0 -4px;
          border-radius: 50%;
          background: #faf8f1;
          animation: loader-pulse 1400ms ease-in-out infinite;
        }
        @keyframes loader-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes loader-pulse {
          0%, 100% { transform: scale(0.8); opacity: 0.6; }
          50% { transform: scale(1.15); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
