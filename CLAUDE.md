# Morph Productions — CLAUDE.md

Next.js 16 (App Router) + TypeScript + Tailwind v4 port of the original static HTML/CSS/jQuery site. Read this before touching animation, CSS, or the Valavaara page — several fixes here exist because the "obvious" approach broke something non-obvious.

## Commands

- `npm run dev` — dev server (Turbopack)
- `npm run build` — production build (**always run this before saying something is fixed** — dev mode has its own compile-latency quirks that can mask or mimic real bugs)
- `npm run start` — serve the production build locally
- `npm run lint` — ESLint

## Architecture

- **Legacy CSS is ported byte-for-byte** into `styles/legacy/*.css` and loaded via real `import` statements (in `app/layout.tsx` and each `app/*/page.tsx`), not `<link>` tags. `<link>` tags rendered from a page component are not reliably render-blocking under Next's streaming SSR and caused a real flash-of-unstyled-content on first load. Don't go back to `<link>` tags for these files.
- **Tailwind's preflight is disabled** (`app/globals.css` imports `tailwindcss/theme.css` + `tailwindcss/utilities.css` directly, skipping `tailwindcss/index.css`) so it can't touch the legacy CSS's own resets.
- **Tailwind's automatic class scanning is disabled** (`source(none)` + explicit `@source` allowlist in `app/globals.css`). The legacy CSS reuses plain semantic class names (`outline`, `hidden`, `container`, etc.) that collide with real Tailwind utility names — if Tailwind scans a file using one of those names, it silently generates the colliding utility and applies it to elements that never intended to use Tailwind (this is exactly what caused the "square social icons" bug: Tailwind's `.outline { outline-style: solid }` collided with the site's own `.outline` icon-variant class). **Any new component that wants Tailwind utilities must be added to the `@source` allowlist in `app/globals.css`, or its classes silently won't generate.**
- **No `pin: true`.** GSAP ScrollTrigger's `pin: true` reparents the pinned element into a wrapper div it creates, invisibly to React. On client-side route change this collides with React's own unmount bookkeeping and throws `NotFoundError: Failed to execute 'removeChild'`. Every "pinned" section (`ScrollScrubVideo`, `ShowReel`) instead renders a tall spacer wrapper (`100vh + scrollLength`) with `position: sticky; top: 0` on the actual content — same visual effect, zero DOM mutation, nothing for React to conflict with. **Do not reintroduce `pin: true`.**
- **`body { overflow-x: clip }`, not `overflow: hidden`.** Any ancestor with `overflow: hidden`/`auto`/`scroll` between a `position: sticky` element and the real document root breaks sticky (it becomes sticky's containing block instead of the viewport). The original site had `#pag-wrapper { overflow: hidden }`; moving that to `body` re-broke sticky the same way, because pairing `overflow-x: hidden` with the default `visible` on the Y axis computes the Y axis to `auto` (per the CSS overflow spec) — which still creates a scroll container. `overflow: clip` clips the same horizontal bleed without ever establishing a scroll container. If sticky video sections start silently going blank partway through their scroll range again, check this first.
- **GSAP effects that create `ScrollTrigger` instances use `useGSAP` from `@gsap/react`**, not a plain `useEffect`. Plain `useEffect` cleanup is scheduled asynchronously after paint; `useGSAP` uses a layout effect so GSAP state is reverted synchronously during React's own commit, before route-change unmounts happen.
- **`lib/gsap.ts`** is the single import point for `gsap`/`ScrollTrigger` (registers the plugin once, client-only) and exports `scheduleScrollTriggerRefresh()` — a debounced `ScrollTrigger.refresh()`. Multiple scroll-video components calling `ScrollTrigger.refresh()` independently at slightly different times caused pinned/sticky sections to mis-measure and show a blank gap before the next section painted. Always call `scheduleScrollTriggerRefresh()`, never `ScrollTrigger.refresh()` directly, when a new ScrollTrigger becomes ready.
- **`prefers-reduced-motion` is respected in `SmoothScroll.tsx`** (Lenis lerp drops to 1 / smoothWheel off). It is *not* respected by the individual scroll-scrub video components — those still scrub on scroll regardless of the OS setting. If this needs full compliance later, `ScrollScrubVideo`/`ShowReel` need a `usePrefersReducedMotion()` (see `lib/`) branch that shows a static frame or lets the video autoplay normally instead of scrubbing.

## Valavaara page — known blocker

The four per-language YouTube videos the client supplied (Kannada `0HNt5F_lEq4`, Hindi `f6K89V1VGH4`, Tamil `aHneBgdc4KQ`, Telugu `KXth3Cikz0k`) all return **"Video unavailable — Playback on other websites has been disabled by the video owner"** when embedded — confirmed by loading the real embed player, not just an API guess. This is a per-video YouTube Studio setting ("Allow embedding", under Advanced settings), not a code bug. It affects *any* website trying to embed these videos, not just this one. The client needs to enable embedding on each video (or supply different video IDs) before the player will actually show a movie. The switching mechanism itself (`components/valavaara/FilmPlayerSection.tsx` + `languages.ts`) works correctly — verified with a video ID known to allow embedding.

## Assets

- `public/assets/` mirrors the original site's asset paths 1:1 (`fonts/`, `video/`, icon PNGs, `menu.json` for the Lottie burger icon) so the ported CSS's relative/absolute references keep working unchanged.
- The hero banner video (`public/assets/video/Optimized-Web-Banner-1.mp4` / `mobile-banner.mp4`) is a placeholder path — the client is providing a real replacement video later. No code changes needed to swap it, just replace the file.
- The loader (`components/Loader.tsx`) does not use the original 1.87MB S3 gif. It's a small inline SVG spinner reusing CSS (`spinner-arc`/`spinner-rotate`) that was already defined but unused in `master3860.css`. It hides on the next paint frame, not on `window.load`, so it doesn't block on media downloads.
