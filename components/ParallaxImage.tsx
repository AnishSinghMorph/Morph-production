"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

type ParallaxImageProps = {
  src: string;
  className?: string;
};

/** How far the image drifts within its frame, as a % of its own height. */
const DRIFT = 7;
/** Enough scale-up that a ±DRIFT shift never exposes an edge inside the frame. */
const OVERSCAN = 1.2;

/**
 * Port of the old `footerEffect`/`footerAnimation` rAF parallax as a GSAP
 * ScrollTrigger scrub: the image drifts more slowly than the page scroll.
 *
 * The original clamped its translate to `<= 0` - the image could only ever
 * move UP, never down. This port originally scrubbed `yPercent` from +25 to 0,
 * which is a downward shift, and since `.pre-footer__parallax` has no CSS rule
 * anywhere (not in this repo, not in the original site's), nothing clipped it:
 * the image spilled over the top of the footer and cut through the social
 * icons. Now the frame clips (`overflow: hidden`, added in master3860.css) and
 * the image is over-scanned so it always covers that frame while drifting.
 */
export default function ParallaxImage({ src, className }: ParallaxImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    const tween = gsap.fromTo(
      img,
      { yPercent: -DRIFT, scale: OVERSCAN },
      {
        yPercent: DRIFT,
        scale: OVERSCAN,
        ease: "none",
        scrollTrigger: {
          trigger: img.parentElement,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <div className="pre-footer__parallax">
      <img ref={imgRef} className={className} src={src} alt="" />
    </div>
  );
}
