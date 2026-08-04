"use client";

/**
 * Bottom-center "scroll to explore" cue overlaid on the hero video. White so
 * it reads against the darker/varied hero footage. Pure CSS animation,
 * paused automatically for prefers-reduced-motion via the media query below
 * (no JS needed to detect it).
 */
export default function ScrollCue() {
  return (
    <div
      className="scroll-cue"
      style={{
        position: "absolute",
        left: "50%",
        bottom: "3rem",
        transform: "translateX(-50%)",
        zIndex: 2,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "0.75rem",
        color: "#ffffff",
        pointerEvents: "none",
      }}
    >
      <span
        style={{
          fontFamily: "Nitti, sans-serif",
          fontSize: "0.875rem",
          fontWeight: 700,
          letterSpacing: "0.25em",
          textTransform: "uppercase",
          textShadow: "0 1px 6px rgba(0,0,0,0.35)",
        }}
      >
        Scroll
      </span>
      <svg width="32" height="48" viewBox="0 0 32 48" fill="none">
        <rect
          x="2"
          y="2"
          width="28"
          height="44"
          rx="14"
          stroke="#ffffff"
          strokeWidth="3"
          style={{ filter: "drop-shadow(0 1px 6px rgba(0,0,0,0.35))" }}
        />
        <circle className="scroll-cue__dot" cx="16" cy="14" r="4" fill="#ffffff" />
      </svg>
      <style>{`
        .scroll-cue {
          animation: scroll-cue-bounce 1400ms cubic-bezier(0.45, 0, 0.2, 1.6) infinite;
        }
        .scroll-cue__dot {
          animation: scroll-cue-move 1400ms cubic-bezier(0.45, 0, 0.2, 1.6) infinite;
        }
        @keyframes scroll-cue-bounce {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50% { transform: translateX(-50%) translateY(10px); }
        }
        @keyframes scroll-cue-move {
          0% { transform: translateY(0); opacity: 1; }
          50% { transform: translateY(16px); opacity: 0.3; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .scroll-cue, .scroll-cue__dot { animation: none; }
        }
      `}</style>
    </div>
  );
}
