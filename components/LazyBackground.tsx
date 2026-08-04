"use client";

import { useEffect, useRef, useState } from "react";

type LazyBackgroundProps = {
  src: string;
  className?: string;
};

/** Loads a CSS background-image only once the section nears the viewport. */
export default function LazyBackground({ src, className }: LazyBackgroundProps) {
  const ref = useRef<HTMLElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setLoaded(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref as never}
      className={className}
      style={loaded ? { backgroundImage: `url(${src})` } : undefined}
    />
  );
}
