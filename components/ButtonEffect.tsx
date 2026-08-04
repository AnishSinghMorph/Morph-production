"use client";

import { useRef } from "react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";

type ButtonEffectProps = {
  href: string;
  children: string;
  className?: string;
};

/**
 * Port of the old `.button--effect` hover text-flip (jquery.moreLess "toggleText")
 * as a GSAP stagger: each letter slides up and back in on hover.
 */
export default function ButtonEffect({ href, children, className }: ButtonEffectProps) {
  const helperRef = useRef<HTMLSpanElement>(null);

  const handleEnter = () => {
    const spans = helperRef.current?.querySelectorAll("span");
    if (!spans || spans.length === 0) return;
    gsap.fromTo(
      spans,
      { yPercent: 0 },
      {
        yPercent: -100,
        duration: 0.25,
        stagger: 0.015,
        ease: "power2.in",
        onComplete: () => {
          gsap.set(spans, { yPercent: 100 });
          gsap.to(spans, { yPercent: 0, duration: 0.25, stagger: 0.015, ease: "power2.out" });
        },
      }
    );
  };

  return (
    <Link
      href={href}
      className={`button button--effect${className ? ` ${className}` : ""}`}
      onMouseEnter={handleEnter}
    >
      <span className="helper" ref={helperRef}>
        {children.split("").map((ch, i) => (
          <span key={i}>{ch}</span>
        ))}
      </span>
      <span className="bg"></span>
    </Link>
  );
}
