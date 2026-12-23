"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "./Providers";

/** Subtle fluid gradient mesh: slow-drifting blurred blobs. */
export function Mesh({ className = "", intensity = 1 }: { className?: string; intensity?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.utils.toArray<HTMLElement>("i", ref.current).forEach((b, i) => {
      const r = gsap.utils.random;
      gsap.to(b, { x: r(-90, 90), y: r(-60, 60), scale: r(0.85, 1.25), duration: r(18, 28), ease: "sine.inOut", repeat: -1, yoyo: true, delay: -i * 3 });
    });
  }, { scope: ref });
  const blobs = [["-8%", "-25%", 480, "var(--mesh-a)"], ["58%", "-15%", 420, "var(--mesh-b)"], ["30%", "55%", 480, "var(--mesh-c)"]] as const;
  return (
    <div ref={ref} className={`mesh ${className}`} aria-hidden style={{ opacity: intensity }}>
      {blobs.map(([l, t, s, c], i) => <i key={i} style={{ left: l, top: t, width: s, height: s, background: c }} />)}
    </div>
  );
}
