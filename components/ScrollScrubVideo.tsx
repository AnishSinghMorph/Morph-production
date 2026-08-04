"use client";

import { useId, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, scheduleScrollTriggerRefresh } from "@/lib/gsap";

type Source = { src: string; type?: string; media?: string };

type ScrollScrubVideoProps = {
  id?: string;
  sources: Source[];
  poster?: string;
  containerClassName: string;
  scrollLength: { desktop: number; mobile: number };
  refreshPriority?: number;
  /** Intro video defers loading until the viewer is near the top (matches old behaviour). */
  deferUntilNearTop?: boolean;
  /** Extra overlay content (e.g. a scroll cue) rendered inside the sticky section, above the video. */
  children?: React.ReactNode;
};

/**
 * Port of the old home.js `setupScrollVideo`: scrubs a <video>'s currentTime
 * against scroll position.
 *
 * Deliberately does NOT use ScrollTrigger's `pin: true`. Pinning reparents
 * this section into a GSAP-created wrapper div behind React's back, which
 * conflicts with React's own unmount bookkeeping on route change (throws
 * removeChild NotFoundError) - switching to `@gsap/react`'s useGSAP reduced
 * how often that showed up but didn't eliminate it. Instead this renders a
 * tall spacer wrapper (100vh + scrollLength) with the actual video section
 * `position: sticky` inside it - CSS achieves the same "pinned while
 * scrolling through it" look with zero DOM mutation, so there's nothing for
 * GSAP to revert and nothing for React to conflict with.
 */
export default function ScrollScrubVideo({
  id,
  sources,
  poster,
  containerClassName,
  scrollLength,
  refreshPriority = 1,
  deferUntilNearTop = false,
  children,
}: ScrollScrubVideoProps) {
  const generatedId = useId();
  const videoId = id ?? generatedId;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      const video = videoRef.current;
      if (!wrapper || !video) return;

      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      let initialized = false;
      let pollId: ReturnType<typeof setInterval> | undefined;
      let seekPending = false;
      let targetTime = 0;

      wrapper.style.height = `calc(100vh + ${isMobile ? scrollLength.mobile : scrollLength.desktop}px)`;

      video.pause();
      video.style.opacity = "0";

      function seekVideo() {
        if (video && video.readyState >= 2 && !video.seeking) {
          video.currentTime = targetTime;
        }
        seekPending = false;
      }

      function initScrollTrigger() {
        if (!video) return;
        video.currentTime = 0.01;
        video.style.opacity = "1";

        const duration = video.duration;
        if (!duration || isNaN(duration)) return;

        const proxy = { time: 0 };

        gsap.to(proxy, {
          time: duration,
          ease: "none",
          scrollTrigger: {
            trigger: wrapper,
            start: "top top",
            end: "bottom bottom",
            scrub: isMobile ? 1.5 : 1,
            invalidateOnRefresh: true,
            fastScrollEnd: true,
            refreshPriority,
          },
          onUpdate: () => {
            const fps = 24;
            targetTime = Math.round(proxy.time * fps) / fps;
            if (!seekPending) {
              seekPending = true;
              requestAnimationFrame(seekVideo);
            }
          },
        });

        scheduleScrollTriggerRefresh();
      }

      function tryInit() {
        if (initialized || !video) return;
        if (video.readyState >= 2 && video.duration) {
          initialized = true;
          initScrollTrigger();
        }
      }

      function startLoading() {
        video?.addEventListener("canplaythrough", tryInit, { once: true });
        video?.addEventListener("loadeddata", tryInit, { once: true });
        if (video && video.readyState < 2) video.load();

        let pollCount = 0;
        pollId = setInterval(() => {
          pollCount++;
          if (initialized || pollCount > 100) {
            if (pollId) clearInterval(pollId);
            if (!initialized && video?.duration) {
              initialized = true;
              initScrollTrigger();
            }
            return;
          }
          tryInit();
        }, 100);
      }

      let scrollListener: (() => void) | undefined;

      if (deferUntilNearTop) {
        const maybeLoad = () => {
          if (window.scrollY < 500) startLoading();
        };
        if (window.scrollY < 500) {
          startLoading();
        } else {
          scrollListener = maybeLoad;
          window.addEventListener("scroll", scrollListener, { once: true, passive: true });
        }
      } else {
        startLoading();
      }

      return () => {
        if (pollId) clearInterval(pollId);
        if (scrollListener) window.removeEventListener("scroll", scrollListener);
      };
    },
    { scope: wrapperRef, dependencies: [deferUntilNearTop, refreshPriority, scrollLength.desktop, scrollLength.mobile] }
  );

  return (
    <div ref={wrapperRef} style={{ height: `calc(100vh + ${scrollLength.desktop}px)` }}>
      <section className={containerClassName} ref={sectionRef} style={{ position: "sticky", top: 0 }}>
        <video id={videoId} ref={videoRef} muted playsInline preload="auto" poster={poster}>
          {sources.map((s) => (
            <source key={s.src} src={s.src} type={s.type ?? "video/mp4"} media={s.media} />
          ))}
        </video>
        {children}
      </section>
    </div>
  );
}
