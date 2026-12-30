"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText, ScrollTrigger } from "./Providers";

type Tag = "h1" | "h2" | "h3" | "p" | "span";

/** GSAP SplitText: masked line-by-line word rise. Falls back to plain text with reduced motion. */
export function SplitHeading({ text, as: Tag = "h2", className, delay = 0, onScroll = true }: { text: string; as?: Tag; className?: string; delay?: number; onScroll?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { gsap.set(el, { opacity: 1 }); return; }
    let split: SplitText | undefined;
    document.fonts.ready.then(() => {
      split = SplitText.create(el, {
        type: "lines,words", mask: "lines", autoSplit: true,
        onSplit(self) {
          gsap.set(el, { opacity: 1 });
          return gsap.from(self.words, {
            yPercent: 105, duration: 1.1, stagger: 0.07, ease: "expo.out", delay: delay + 0.3,
            scrollTrigger: onScroll ? { trigger: el, start: "top 92%", once: true } : undefined,
          });
        },
      });
      ScrollTrigger.refresh();
    });
    return () => split?.revert();
  }, { scope: ref });
  const T = Tag as React.ElementType;
  return <T ref={ref} className={className} style={{ opacity: 0 }}>{text}</T>;
}
