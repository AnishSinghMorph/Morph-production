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
      // Read every offsetTop up front. Interleaving these reads with the string
      // building below forces a synchronous layout per character - hundreds of
      // reflows per paragraph, right in the middle of hydration.
      const tops = charSpans.map((span) => span.offsetTop);

      let html = `<span class="row-effect"><span class="row-effect__inner">`;
      charSpans.forEach((span, j) => {
        html += span.textContent ?? "";
        if (j + 1 >= charSpans.length) return;
        // A jump in offsetTop means the text wrapped here, which is the only
        // way to find real rendered line breaks.
        if (tops[j] < tops[j + 1]) {
          html += `</span></span><span class="row-effect"><span class="row-effect__inner">`;
        }
      });
      html += `</span></span>`;

      block.innerHTML = html;
    });

    // One ScrollTrigger per line, so each reveals exactly when IT crosses into
    // view. The previous version fired a single 150ms-per-row setTimeout
    // cascade from the moment the block first entered the viewport - on a tall
    // block, a normal-speed scroll carried later rows past the viewport before
    // their turn in that queue came up, so they revealed off-screen or not at
    // all.
    const rows = Array.from(container.querySelectorAll(".row-effect"));
    let revealed = 0;
    let flattenTimer: ReturnType<typeof setTimeout> | undefined;

    const triggers = rows.map((row) =>
      ScrollTrigger.create({
        trigger: row,
        start: "top 92%",
        once: true,
        onEnter: () => {
          row.classList.add("row-effect--active");
          revealed++;
          if (revealed === rows.length) {
            // Once every line has played, drop the wrapper spans and go back to
            // plain text. 2000ms matches .row-effect__inner's CSS transition.
            flattenTimer = setTimeout(() => {
              blocks.forEach((block, i) => {
                block.textContent = paragraphs[i]?.text ?? "";
              });
            }, 2000);
          }
        },
      })
    );

    return () => {
      if (flattenTimer) clearTimeout(flattenTimer);
      triggers.forEach((t) => t.kill());
    };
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
