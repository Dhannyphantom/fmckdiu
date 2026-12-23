"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "./Providers";

/** Infinite ticker whose speed (and direction) reacts to scroll velocity. */
export function Marquee({ children, speed = 38, className = "" }: { children: React.ReactNode; speed?: number; className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.to(track.current, { xPercent: -50, ease: "none", duration: speed, repeat: -1 });
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 260);
        gsap.to(tween, { timeScale: self.direction * (1 + Math.abs(v)), duration: 0.25, overwrite: true });
        gsap.to(tween, { timeScale: 1, duration: 1.2, delay: 0.25, overwrite: false });
      },
    });
  }, { scope: track });
  return (
    <div className={`overflow-hidden ${className}`}>
      <div ref={track} className="marquee-track">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>{children}</div>
      </div>
    </div>
  );
}
