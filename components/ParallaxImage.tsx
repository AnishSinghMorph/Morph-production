"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

type ParallaxImageProps = {
  src: string;
  className?: string;
};

/**
 * Port of the old `footerEffect`/`footerAnimation` rAF parallax as a GSAP
 * ScrollTrigger scrub: the image drifts upward more slowly than the page scroll.
 */
export default function ParallaxImage({ src, className }: ParallaxImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    const tween = gsap.fromTo(
      img,
      { yPercent: 25 },
      {
        yPercent: 0,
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
