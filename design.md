# Morph Productions — Design System

This documents the design system **as it actually exists in the codebase** (extracted from `styles/legacy/*.css`), not a newly generated one — the brand identity predates this Next.js port and was preserved pixel-for-pixel. Treat this as a reference, not a spec to redesign against.

## Brand identity

Independent film/creative-technology production studio. The visual language is quiet and editorial: deep navy, warm cream, a single gold accent used sparingly for emphasis — not a typical "startup SaaS" palette.

## Color

| Token | Hex | Used for |
|---|---|---|
| Navy (ink) | `#0a1622` | Primary text, home page logo/nav, dark UI chrome |
| Cream (paper) | `#faf8f1` | Primary background, light-mode logo/nav, body text on dark sections |
| Charcoal-green | `#1c2117` | Secondary dark background (About page hero, Show/Reel section, player chrome) |
| Gold accent | `#c8891c` | `.text-yellow` emphasis text, active/selected state (e.g. Valavaara language pills) — used sparingly, never as a base color |
| Blue (rare) | `#4990d9` | Occasional link/accent, not a primary token |

Do not introduce new brand colors. If a new UI element needs a color, pick from this table first; only reach for Tailwind's default palette on components explicitly scoped as "new" (see CLAUDE.md's `@source` allowlist).

## Typography

Two-typeface system, both self-hosted (`public/assets/fonts/`):

- **Canela** (serif, weight 300) — headings and body copy. The reflective, editorial voice of the brand.
- **Nitti** (`.font-nitti` utility class) — UI chrome: nav links, footer, buttons, captions. Everything that reads as "interface" rather than "content" uses Nitti.

Fluid type scale via media queries rather than `clamp()` (see `.text-intro`, `.film-incentives h2` etc. in `styles/legacy/home.css`) — base size increases at `768px`, `1200px`, `1480px` breakpoints. Follow this existing pattern for new fluid text rather than introducing `clamp()`/`rem`-scale conventions.

## Layout patterns

- `.row` / `.row--flex` — the base horizontal section/flex primitives used throughout instead of a grid framework.
- Full-bleed, `100vh` hero/video sections (`.intro-container`, `.outro-container`, `.video-animation-container`) are the site's signature move — content that "takes over the screen" during a scroll-driven sequence. These are implemented as `position: sticky` spacer-wrapper pairs, not `pin: true` (see CLAUDE.md for why).
- Header is `position: fixed`, transparent by default, gains a solid background (`with-bg` class) either permanently (About page) or dynamically on scroll-up (all other pages).

## Motion

- **Lenis** smooth scroll (near-instant when `prefers-reduced-motion` is set) drives the scroll position that GSAP ScrollTrigger reads.
- **GSAP ScrollTrigger** (no `pin: true` — see CLAUDE.md) scrubs: hero/outro video playback position, the About page Show/Reel scale+text-slide, and the line-by-line text reveal (`IntroEffect`).
- Line reveal (`.row-effect` / `.row-effect--active`) is a real per-rendered-line mask+slide, not a fade — text is measured post-layout to find actual line breaks (can't be known ahead of time), then each line staggers in 150ms apart.
- Hover text-flip (`ButtonEffect`, e.g. "Learn more ↗") is a per-letter vertical slide-and-reset, ported from the original jQuery `toggleText` plugin behavior.

## New-component conventions (Tailwind-scoped pieces)

A handful of pieces are genuinely new (not ported) and use Tailwind utilities directly instead of the legacy CSS system: `components/valavaara/LanguageSelector.tsx`, `FilmPlayer.tsx`, `FilmCarousel.tsx`. For these:

- Reuse the brand tokens above as Tailwind arbitrary values (`bg-[#c8891c]`, `text-[#0a1622]/55`) rather than Tailwind's default color palette.
- `rounded-full` pill buttons with a subtle border by default, filled with the gold accent + white text when active — this is the established "select one of N options" pattern (see `LanguageSelector`), reuse it rather than inventing a new selection pattern.
- Because Tailwind's preflight/reset is globally disabled, native form control chrome (button background, appearance) must be reset explicitly per-component (`appearance-none`, explicit `bg-transparent`/`bg-*`) — don't assume preflight has done this for you.
- Any file using Tailwind utilities must be added to the `@source` allowlist in `app/globals.css` or its classes won't generate at all (see CLAUDE.md).

## Known gap

- `prefers-reduced-motion` is respected for Lenis's easing but not yet for the scroll-scrub video components themselves (they still scrub regardless of the OS setting). See CLAUDE.md "Architecture" section for the fix if this needs full compliance.
