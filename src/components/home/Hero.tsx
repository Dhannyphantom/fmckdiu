"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ShieldCheck, FileSearch } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Mesh } from "@/components/motion/Mesh";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Magnetic } from "@/components/motion/Magnetic";
import { px, HERO } from "@/lib/images";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);
  return (
    <section ref={ref} data-nav="light" className="relative overflow-hidden bg-gradient-to-b from-[#e4eefb] via-[#f1f6fc] to-bg pb-16 pt-32 dark:from-bg-soft dark:via-bg dark:to-bg sm:pt-40 lg:pb-24">
      <Mesh intensity={0.55} />
      <div className="wrap relative z-10 grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="eyebrow inline-flex items-center gap-2 rounded-full border bg-surface/70 px-3.5 py-1.5 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-teal" />Drug Information Unit · FMC Keffi
          </motion.p>
          <SplitHeading as="h1" onScroll={false} delay={0.05} text="Better medication use, backed by evidence." className="h-display mt-5 text-[2.6rem] sm:text-6xl lg:text-[4.2rem]" />
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }} className="mt-6 max-w-md text-lg leading-relaxed text-ink-2">
            Ask a drug question and follow it to a reviewed, referenced answer from hospital pharmacists.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.38 }} className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic strength={0.2}><Button href="/ask-the-diu" size="lg" arrow>Ask a drug question</Button></Magnetic>
            <Button href="/drug-information" variant="ghost" size="lg">Browse the library</Button>
          </motion.div>
          <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-10 flex flex-wrap gap-x-7 gap-y-2 text-[13px] font-medium text-ink-2">
            <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-teal" />Independently reviewed</li>
            <li className="flex items-center gap-2"><FileSearch size={16} className="text-teal" />Every source cited</li>
          </motion.ul>
        </div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto w-full max-w-[520px]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[36px] bg-surface-2 shadow-[0_30px_60px_-30px_rgba(10,20,36,.45)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <motion.img src={px(HERO.main, 1000)} alt="Pharmacist in a hospital pharmacy" fetchPriority="high" referrerPolicy="no-referrer" style={{ y, scale }} className="photo absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
          </div>
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="glass absolute -left-4 bottom-8 flex max-w-[250px] items-start gap-3 rounded-2xl border p-4 sm:-left-8">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white"><ShieldCheck size={18} /></span>
            <p className="text-[13px] leading-snug"><b className="block">Second-pharmacist review</b><span className="text-ink-2">Nothing is released until it is approved.</span></p>
          </motion.div>
          <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.6 }} className="glass absolute -right-2 top-8 hidden items-center gap-2 rounded-full border px-4 py-2.5 text-[13px] font-semibold sm:flex"><span className="h-2 w-2 rounded-full bg-teal" />Traceable end to end</motion.div>
        </motion.div>
      </div>
    </section>
  );
}
