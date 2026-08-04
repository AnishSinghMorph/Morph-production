"use client";

import { useEffect, useMemo, useRef } from "react";
import { ScrollTrigger } from "@/lib/gsap";

export type IntroParagraph = { text: string; className?: string };

type IntroEffectProps = {
  paragraphs: IntroParagraph[];
  className?: string;
  as?: "section" | "div";
};

/**
 * Splits each paragraph into per-rendered-line spans (measuring real line
 * wraps via offsetTop, since text reflow can't be known ahead of layout)
 * and reveals each line with a 150ms stagger once the block scrolls into
 * view. Port of the old app.js `introEffect` jQuery behaviour, driven by
 * GSAP ScrollTrigger.
 *
 * The plain paragraphs are rendered up front via dangerouslySetInnerHTML so
 * they're present in the initial HTML (correct layout height, real content
 * for SEO/no-JS - no blank flash before hydration). Using
 * dangerouslySetInnerHTML also means React only ever diffs the HTML string,
 * never individual child nodes, so the later imperative rewrite into
 * row-effect spans can't conflict with React's reconciler on a future
 * re-render (which otherwise throws NotFoundError on removeChild).
 */
export default function IntroEffect({ paragraphs, className, as = "section" }: IntroEffectProps) {
  const ref = useRef<HTMLElement | null>(null);

  const initialHtml = useMemo(
    () =>
      paragraphs
        .map((p) => `<p${p.className ? ` class="${p.className}"` : ""}>${p.text}</p>`)
        .join(""),
    [paragraphs]
  );

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const blocks = Array.from(container.querySelectorAll("p")) as HTMLParagraphElement[];

    blocks.forEach((block, i) => {
      const text = paragraphs[i]?.text ?? block.textContent ?? "";
      block.innerHTML = text
        .split("")
        .map((ch) => `<span>${ch}</span>`)
        .join("");

      const charSpans = Array.from(block.querySelectorAll("span"));
      let html = `<span class="row-effect"><span class="row-effect__inner">`;

      charSpans.forEach((span, j) => {
        html += span.textContent ?? "";
        const next = charSpans[j + 1];
        if (!next) return;
        if (span.offsetTop < next.offsetTop) {
          html += `</span></span><span class="row-effect"><span class="row-effect__inner">`;
        }
      });

      html += `</span></span>`;
      block.innerHTML = html;
    });

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: "top 75%",
      once: true,
      onEnter: () => {
        const rows = container.querySelectorAll(".row-effect");
        rows.forEach((row, i) => {
          setTimeout(() => row.classList.add("row-effect--active"), 150 * i);
        });
        setTimeout(() => {
          blocks.forEach((block, i) => {
            block.textContent = paragraphs[i]?.text ?? "";
          });
        }, 10000);
      },
    });

    return () => trigger.kill();
  }, [paragraphs]);

  const Tag = as;
  return (
    <Tag
      ref={ref as never}
      className={className}
      dangerouslySetInnerHTML={{ __html: initialHtml }}
    />
  );
}
