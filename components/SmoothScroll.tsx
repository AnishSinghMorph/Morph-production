"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function SmoothScroll() {
  useEffect(() => {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const lenis = new Lenis({
      // Near-instant instead of eased when the user has asked the OS for
      // reduced motion - scroll position still drives ScrollTrigger (the
      // video scrub etc. can't disappear entirely), but the easing/inertia
      // that causes the most motion-sickness complaints is removed.
      lerp: reducedMotion ? 1 : isMobile ? 0.12 : 0.1,
      wheelMultiplier: isMobile ? 0.8 : 1,
      touchMultiplier: 1.5,
      smoothWheel: !reducedMotion,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const update = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);

  return null;
}
