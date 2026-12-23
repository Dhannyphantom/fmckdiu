"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TLink } from "@/components/motion/TLink";
import { Cover } from "@/components/ui/Cover";
import { fmtDate } from "@/lib/format";
import { hrefOf, typeLabel, type Pub } from "@/components/ui/PubCards";

/** Large auto-advancing featured card (Oenzy/Carrino hero slider) */
export function FeaturedSlider({ items }: { items: Pub[] }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const n = items.length;
  const go = (d: number) => { setDir(d); setI((x) => (x + d + n) % n); };
  useEffect(() => {
    if (paused || n < 2) return;
    const t = setInterval(() => go(1), 6500);
    return () => clearInterval(t);
  });
  if (!n) return null;
  const p = items[i];
  return (
    <div className="relative overflow-hidden rounded-[28px] bg-navy" style={{ minHeight: 420 }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} role="region" aria-roledescription="carousel" aria-label="Featured publications">
      <AnimatePresence initial={false} custom={dir} mode="popLayout">
        <motion.div key={p.id} custom={dir} className="absolute inset-0"
          variants={{ enter: (d: number) => ({ x: d * 80, opacity: 0, scale: 1.04 }), center: { x: 0, opacity: 1, scale: 1 }, exit: (d: number) => ({ x: d * -80, opacity: 0 }) }}
          initial="enter" animate="center" exit="exit" transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
          <Cover type={p.type} theme={p.coverTheme} severity={p.severity} className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        </motion.div>
      </AnimatePresence>
      <div className="relative flex min-h-[420px] flex-col justify-end p-6 text-white sm:p-10">
        <AnimatePresence mode="wait">
          <motion.div key={p.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.5, delay: 0.15 }} className="max-w-2xl">
            <span className="rounded-md bg-white/90 px-2.5 py-1 text-[11px] font-bold text-primary">{typeLabel(p.type)}</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] sm:text-5xl"><TLink href={hrefOf(p)}>{p.title}</TLink></h2>
            <p className="mt-3 max-w-xl text-[15px] text-white/85">{p.summary}</p>
            <p className="mt-4 flex items-center gap-2 text-xs text-white/75"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/25 font-bold">{p.author?.[0]}</span>{p.author} · {fmtDate(p.publishedAt)}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-1.5" role="tablist">{items.map((it, k) => <button key={it.id} aria-label={`Slide ${k + 1}`} onClick={() => { setDir(k > i ? 1 : -1); setI(k); }} className="h-1.5 overflow-hidden rounded-full bg-white/30 transition-all" style={{ width: k === i ? 44 : 14 }}>{k === i && <motion.span key={`${paused}-${i}`} className="block h-full bg-white" initial={{ width: "0%" }} animate={{ width: paused ? "0%" : "100%" }} transition={{ duration: paused ? 0 : 6.5, ease: "linear" }} />}</button>)}</div>
          <div className="flex gap-2"><button aria-label="Previous" onClick={() => go(-1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink hover:bg-white"><ChevronLeft size={18} /></button><button aria-label="Next" onClick={() => go(1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink hover:bg-white"><ChevronRight size={18} /></button></div>
        </div>
      </div>
    </div>
  );
}
