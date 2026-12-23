"use client";
import { motion } from "motion/react";

/** Calm page header: small eyebrow, one clear title, one line of context. */
export function PageHero({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <section data-nav="light" className="relative overflow-hidden border-b bg-bg-soft pb-12 pt-32 sm:pt-40">
      <div className="wrap relative">
        {eyebrow && <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="eyebrow mb-3">{eyebrow}</motion.p>}
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="h-display max-w-3xl text-4xl sm:text-6xl">{title}</motion.h1>
        {lead && <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.08 }} className="mt-4 max-w-xl text-lg text-ink-2">{lead}</motion.p>}
        {children && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="mt-6">{children}</motion.div>}
      </div>
    </section>
  );
}
