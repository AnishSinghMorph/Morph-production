import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  // Mobile browsers fire a resize every time the URL bar shows/hides during
  // scroll. Left alone, each one triggers a full refresh that re-measures
  // every sticky scroll-video section mid-scroll.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

let refreshScheduled = false;

/**
 * Coalesces multiple "please refresh" requests (e.g. several pinned scroll
 * videos becoming ready at slightly different times) into a single
 * ScrollTrigger.refresh() a couple of frames later, once layout has settled.
 * Calling ScrollTrigger.refresh() independently per-instance is what caused
 * pinned sections to mis-measure and produce a blank gap before the next
 * section's content painted.
 */
export function scheduleScrollTriggerRefresh() {
  if (refreshScheduled) return;
  refreshScheduled = true;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      refreshScheduled = false;
      ScrollTrigger.refresh();
    });
  });
}

export { gsap, ScrollTrigger };
