import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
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
