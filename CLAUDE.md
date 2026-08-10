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

## Header / logo colour — do not set the fill inline

`master3860.css` has a global `#logo path { fill: #faf8f1 }`. That's an ID + element selector, so it
outranks any class selector — including the `<style>.st0{…}</style>` inside the logo SVG itself. It
matches the three `<path>` letters (**O R P**) but *not* the two `<polygon>` ones (**M H**), so
anything set via `.st0` reaches only half the wordmark and splits it into two colours. This bug has
now been introduced twice.

`home.css` **also** has a `#logo path` rule. Same specificity as master's, loaded later, so it wins
on the home page — check both files before concluding what colour the logo is.

Colour is switched **only** by a class on `<header>`, and every such rule must cover the paths *and*
the polygons' `#XMLID_…` ids or the wordmark splits:

- `with-bg` (`withBgDefault` prop) — dark logo/nav on the white bar; About and Valavaara. The same
  prop also stops the scroll handler stripping `with-bg` off near the top of the page.
- `header--dark` (`dark` prop) — home only, defined in `home.css`. The header sits over a bright
  hero video there, so logo, nav and burger all go dark.
- `.menu--visible` — mobile menu open; white + `mix-blend-mode: exclusion`.

**`with-bg` and `slideOut` are React state in `Header.tsx`, not `classList` calls.** Written straight
to the DOM they outlive a client-side navigation, so you'd arrive on the home page still wearing the
white bar picked up on Contact or About. As state they're re-derived from the current page's props
every render. Don't "simplify" them back into `header.classList.add(...)`.

**Rules in `home.css` must be scoped to `.header--dark`, never to bare `#logo` / `.menu__burger` /
`.main-nav`.** A route stylesheet is not unloaded when you navigate away client-side, so unscoped
rules there keep applying on every page reached *from* home (a dark logo on Contact's dark
background, for one). A hard load of the other route looks fine, which makes this easy to miss —
reproduce it by navigating, not by reloading. The home rules are also wrapped in
`body:not(.menu--visible)` so the menu-open treatment still wins on mobile.

## Valavaara page — known blocker

The four per-language YouTube videos the client supplied (Kannada `0HNt5F_lEq4`, Hindi `f6K89V1VGH4`, Tamil `aHneBgdc4KQ`, Telugu `KXth3Cikz0k`) all return **"Video unavailable — Playback on other websites has been disabled by the video owner"** when embedded — confirmed by loading the real embed player, not just an API guess. This is a per-video YouTube Studio setting ("Allow embedding", under Advanced settings), not a code bug. It affects *any* website trying to embed these videos, not just this one. The client needs to enable embedding on each video (or supply different video IDs) before the player will actually show a movie. The switching mechanism itself (`components/valavaara/FilmPlayerSection.tsx` + `languages.ts`) works correctly — verified with a video ID known to allow embedding.

## Assets

- `public/assets/` mirrors the original site's asset paths 1:1 (`fonts/`, `video/`, icon PNGs) so the ported CSS's relative/absolute references keep working unchanged. `menu.json` is the original Lottie burger animation and is **no longer used** — the burger is a static SVG in `components/MenuBurger.tsx` and `lottie-react` has been uninstalled. Keep the icon drawn as filled `<path>`s: the legacy CSS colours it via `.menu__burger path { fill: … }` plus per-header-state overrides, so strokes or `<rect>`s would come out uncoloured.
- The hero banner video (`public/assets/video/Optimized-Web-Banner-1.mp4` / `mobile-banner.mp4`) is a placeholder path — the client is providing a real replacement video later. No code changes needed to swap it, just replace the file.
- The loader (`components/Loader.tsx`) is the branded liquid-glass wordmark loader ported from the static site — not the original 1.87MB S3 gif, and no longer the interim SVG spinner. Three things about it are load-bearing:
  - It's rendered **once from `app/layout.tsx`**, not per page. Mounting it per route replays it on every client-side navigation.
  - Whether it plays is decided by an **inline script in `<head>`** that stamps `is-loading` / `loader-skip` on `<html>` from `sessionStorage` *before first paint*. Deciding this inside the component paints the loader first and flashes it on every repeat load.
  - The scroll lock is `html.is-loading { overflow: clip }`, **not `hidden`** — same reason as the `body { overflow-x: clip }` note above. `finish()` calls `scheduleScrollTriggerRefresh()` after unlocking, because anything that measured while scrolling was locked saw a zero-height scroll range.
  - GSAP targets are resolved to **real elements** at the top of the effect, not selector strings. `useGSAP`'s `scope` only rewrites selectors evaluated synchronously inside the callback; the hide timeline runs later from a timer/event, where a string would silently resolve globally.
- **Videos are muted and audio-free on purpose.** The scrub videos in `public/assets/video/` carry no audio track — don't re-add one. `mobile-banner.mp4` and `morph-logo.mp4` are also encoded with a keyframe every ~0.5s (`-g 12`/`-g 15`); the outro previously had 3 keyframes across 305 frames, so every scrub seek decoded ~100 frames. If you re-export these, keep the dense GOP or scrubbing gets choppy again. Note the hero (`Optimized-Web-Banner-1.mp4`) is deliberately *not* re-encoded — it's high-motion 1080p that already compresses near-optimally, and every re-encode tried (including 720p) came out **larger**.
