"use client";

type MenuBurgerProps = {
  open: boolean;
  onToggle: () => void;
};

/**
 * Static burger / close icon - no animation, no Lottie.
 *
 * Drawn as filled <path>s rather than <rect>s or strokes on purpose: the
 * legacy CSS colours this icon with `.menu__burger path { fill: … }` and its
 * per-header-state overrides, so only filled paths pick up the right colour.
 */
export default function MenuBurger({ open, onToggle }: MenuBurgerProps) {
  return (
    <button
      type="button"
      className="menu__burger"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? "Close menu" : "Open menu"}
      // Tailwind's preflight is disabled site-wide, so native <button> chrome
      // has to be cleared by hand or the burger renders in a grey box.
      style={{ background: "none", border: 0, padding: 0, font: "inherit", color: "inherit" }}
    >
      <svg viewBox="0 0 36 32" aria-hidden="true" focusable="false">
        {open ? (
          <>
            <g transform="rotate(45 18 16)">
              <path d="M5 14.5h26v3H5z" />
            </g>
            <g transform="rotate(-45 18 16)">
              <path d="M5 14.5h26v3H5z" />
            </g>
          </>
        ) : (
          <>
            <path d="M4 8h28v3H4z" />
            <path d="M4 14.5h28v3H4z" />
            <path d="M4 21h28v3H4z" />
          </>
        )}
      </svg>
    </button>
  );
}
