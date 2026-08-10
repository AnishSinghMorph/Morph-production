"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, scheduleScrollTriggerRefresh } from "@/lib/gsap";

/** Long enough for the assembly + collapse-and-catch + wiggle to play out. */
const MIN_SHOW = 3400;
/** Safety net: the hero is a large video, but never hold the page hostage. */
const MAX_SHOW = 15000;

export const LOADER_SESSION_KEY = "morphLoaderShown";

/**
 * Branded full-page loader: a frosted-glass pane over slowly drifting liquid
 * blobs, with the MORPH wordmark assembling, buckling as if it's about to
 * collapse, then catching itself with a glitchy snap. Deliberately not a
 * spinner or progress bar, so it reads as a brand moment rather than a stall.
 *
 * Rendered once from app/layout.tsx, not per page - mounting it per route
 * would re-run it on every client-side navigation.
 *
 * Whether it plays at all is decided before first paint by the inline script
 * in layout.tsx, which stamps `is-loading` or `loader-skip` on <html> from
 * sessionStorage. Reading that here instead would be too late: the element
 * would paint first and flash.
 */
export default function Loader() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const loader = ref.current;
      if (!loader) return;

      const html = document.documentElement;
      if (html.classList.contains("loader-skip")) return;

      // Resolved once, as real elements. useGSAP's `scope` only rewrites
      // selector strings evaluated synchronously inside this callback - the
      // hide timeline below runs later, from a timer or event, where a
      // ".loader__letter" string would silently fall back to a global lookup.
      const letters = loader.querySelectorAll(".loader__letter");
      const rule = loader.querySelector(".loader__rule");
      const label = loader.querySelector(".loader__label");
      const pane = loader.querySelector(".loader__pane");
      const blobA = loader.querySelector(".loader__blob--a");
      const blobB = loader.querySelector(".loader__blob--b");
      const blobC = loader.querySelector(".loader__blob--c");

      try {
        sessionStorage.setItem(LOADER_SESSION_KEY, "1");
      } catch {
        // Private mode / storage disabled - just show the loader every time.
      }

      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Only the home page has a heavy above-the-fold video to gate on; every
      // other page just needs the document itself to finish loading.
      const isHome = !!document.getElementById("intro-video");

      const shownAt = Date.now();
      let hidden = false;
      const loopTweens: gsap.core.Tween[] = [];

      function finish() {
        html.classList.remove("is-loading");
        loader?.classList.add("hidden");
        // Scroll was locked while the loader was up, so anything that measured
        // during that window needs a second look now that the page can scroll.
        scheduleScrollTriggerRefresh();
      }

      function hide() {
        if (hidden) return;
        hidden = true;

        loopTweens.forEach((t) => t.kill());

        if (prefersReducedMotion) {
          finish();
          return;
        }

        gsap
          .timeline({ onComplete: finish })
          .to(letters, { scale: 1.06, duration: 0.4, ease: "power2.in" }, 0)
          .to(loader, { autoAlpha: 0, duration: 0.6, ease: "power2.inOut" }, 0.15);
      }

      const maxTimer = setTimeout(hide, MAX_SHOW);

      function ready() {
        clearTimeout(maxTimer);
        const elapsed = Date.now() - shownAt;
        setTimeout(hide, Math.max(0, MIN_SHOW - elapsed));
      }

      // The hero is the only video above the fold - let the loader lift as soon
      // as IT can scrub (ScrollScrubVideo dispatches this), rather than waiting
      // on window `load`, which also waits on the outro video far below.
      if (isHome) {
        window.addEventListener("morph:hero-ready", ready, { once: true });
      } else if (document.readyState === "complete") {
        ready();
      } else {
        window.addEventListener("load", ready, { once: true });
      }

      if (!prefersReducedMotion) {
        // Blobs drifting behind the frosted pane the whole time the loader is
        // up - this is what gives the glass something to distort instead of a
        // flat navy tint.
        loopTweens.push(
          gsap.to(blobA, {
            x: "+=70", y: "+=50", scale: 1.08,
            duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1,
          }),
          gsap.to(blobB, {
            x: "-=60", y: "-=45", scale: 1.1,
            duration: 11, ease: "sine.inOut", yoyo: true, repeat: -1,
          }),
          gsap.to(blobC, {
            x: "+=45", y: "-=65", scale: 1.15,
            duration: 7.5, ease: "sine.inOut", yoyo: true, repeat: -1,
          })
        );

        gsap
          .timeline({ delay: 0.1 })
          .to(letters, {
            opacity: 1, x: 0, y: 0, scale: 1,
            duration: 0.7, stagger: 0.09, ease: "back.out(1.6)",
          })
          .to(rule, { scaleX: 1, duration: 0.5, ease: "power2.out" }, "-=0.25")
          .to(label, { opacity: 1, duration: 0.6, ease: "power1.out" }, "-=0.4")
          // sag downward like it's starting to give way
          .to(
            letters,
            {
              y: "+=16", scaleY: 0.8, scaleX: 1.08, skewX: -5, rotate: 3,
              duration: 0.4, ease: "power2.in",
              stagger: { each: 0.05, from: "center" },
            },
            "+=0.35"
          )
          .to(letters, {
            y: "+=8", scaleY: 0.62, duration: 0.14, ease: "power1.in",
            stagger: { each: 0.02, from: "center" },
          })
          // a quick glitch flicker right at the brink of collapse
          .to(letters, { opacity: 0.45, duration: 0.045, repeat: 3, yoyo: true }, "<")
          // instead of falling, it snaps back up crooked - the "weird" catch
          .to(letters, {
            y: 0, opacity: 1, scaleY: 1, scaleX: 1, skewX: 7, rotate: -5,
            duration: 0.24, ease: "power4.out",
            stagger: { each: 0.035, from: "random" },
          })
          // elastic jelly settle, unevenly per letter
          .to(letters, {
            skewX: 0, rotate: 0, duration: 0.55, ease: "elastic.out(1, 0.3)",
            stagger: { each: 0.045, from: "random" },
          })
          .add(() => {
            // once it's settled, ease into a slow liquid idle
            loopTweens.push(
              gsap.to(pane, {
                rotate: 0.5, skewX: 0.6,
                duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1,
              }),
              gsap.to(letters, {
                y: "+=5", rotate: 2,
                duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: -1,
                stagger: { each: 0.12, from: "start", yoyo: true },
              })
            );
          });
      }

      return () => {
        clearTimeout(maxTimer);
        window.removeEventListener("morph:hero-ready", ready);
        window.removeEventListener("load", ready);
        html.classList.remove("is-loading");
      };
    },
    { scope: ref }
  );

  return (
    <div className="loader" ref={ref}>
      <div className="loader__liquid">
        <span className="loader__blob loader__blob--a" />
        <span className="loader__blob loader__blob--b" />
        <span className="loader__blob loader__blob--c" />
      </div>
      <div className="loader__pane">
        <div className="loader__inner">
          <svg className="loader__mark" viewBox="0 0 1024.4 226.4" xmlns="http://www.w3.org/2000/svg">
            <g className="loader__letter">
              <polygon
                className="st0"
                points="0,0 0,224.4 44.2,224.4 44.2,133.6 107.7,220.8 171.5,133.6 171.5,224.4 215.7,224.4 215.7,0 107.7,147.5 0,0 "
              />
            </g>
            <g className="loader__letter">
              <path
                className="st0"
                d="M351,3c-30.9,0-57.1,10.9-79.1,32.8c-22,21.9-33,48.2-33,78.6c0,30.7,11,56.8,33,78.6c22,21.9,48.2,32.8,79.1,32.8s57.1-10.9,79.1-32.8c22-21.9,33-47.9,33-78.6s-11-56.8-33-78.6C408.1,13.9,381.7,3,351,3L351,3z M398.3,161.4c-13.1,13-29.1,19.5-47.6,19.5c-18.4,0-34.5-6.5-47.6-19.5c-13.1-13-19.6-28.7-19.6-47.3c0-18.3,6.5-34,19.6-47.3C316.2,53.8,332,47,350.7,47c18.4,0,34.2,6.5,47.6,19.8c13.1,13,19.9,29,19.9,47.3C418.2,132.7,411.7,148.4,398.3,161.4L398.3,161.4z"
              />
            </g>
            <g className="loader__letter">
              <path
                className="st0"
                d="M621.9,124.5c9.3-13,14-25.1,14-41.7V76c0-21.3-6.3-35.5-21.5-50.6C599.2,10.3,578,3,556.6,3h-72.2v220.6h44.5v-86l57,86h54.3L590,146.9C604.6,141.3,612.7,137.5,621.9,124.5L621.9,124.5z M581.3,100.5c-6.6,6.5-11,8.9-20.3,8.9h-31.9V47.3h25.1c9.3,0,20.9,2.4,27.5,8.9c6.6,6.5,9,12.7,9,21.6C590,86.6,587.6,94,581.3,100.5L581.3,100.5z"
              />
            </g>
            <g className="loader__letter">
              <path
                className="st0"
                d="M772.5,3h-33h-44.3v78.2V115h-48.1l-17.5,44h65.6v0.3v67.1h44.3v-67.1h33c21.4,0,39.5-7.5,55-22.8c15.1-15.3,22.9-33.5,22.9-55.1s-7.4-39.8-22.9-55.4C812,10.5,793.9,3,772.5,3L772.5,3z M795.9,104.8c-6.5,6.6-14.3,9.9-23.5,9.9h-33V81.2V47.6h33c9.2,0,16.9,3.3,23.5,9.9c6.5,6.6,9.8,14.7,9.8,23.7C805.7,90.5,802.5,98.5,795.9,104.8L795.9,104.8z"
              />
            </g>
            <g className="loader__letter">
              <polygon
                className="st0"
                points="980.8,3 980.8,92.2 915.6,92.2 915.6,3 871.7,3 871.7,226.1 915.6,226.1 915.6,136.9 980.8,136.9 980.8,226.1 1024.4,226.1 1024.4,3 980.8,3 "
              />
            </g>
          </svg>
          <span className="loader__rule" />
          <span className="loader__label">Productions</span>
        </div>
      </div>
    </div>
  );
}
