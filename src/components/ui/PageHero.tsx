"use client";
import { motion } from "motion/react";

export function PageHero({ title, lead, children }: { eyebrow?: string; title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <section data-nav="dark" className="page-head pb-12 pt-32 sm:pt-40"
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`); }}>
      <div className="wrap">
        <motion.h1 initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="h-display max-w-4xl text-[clamp(2.5rem,7vw,5rem)]">{title}</motion.h1>
        {lead && <p className="mt-5 max-w-xl border-t border-white/25 pt-4 text-lg text-white/80">{lead}</p>}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
