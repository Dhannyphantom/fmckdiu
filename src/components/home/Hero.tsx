"use client";
import { motion } from "motion/react";
import { Button } from "@/components/ui/Button";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { px, HERO } from "@/lib/images";

export function Hero() {
  return (
    <section data-nav="dark" className="relative flex h-svh min-h-[560px] items-end overflow-hidden bg-[#04201a] text-white">
      <div aria-hidden className="absolute inset-0">
        {[HERO.main, HERO.lab, HERO.pills].map((id, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={id} src={px(id, 1400)} alt="" referrerPolicy="no-referrer" className="hero-shot absolute inset-0 h-full w-full object-cover" style={{ animationDelay: `${i * 6 - 1.5}s` }} />
        ))}
        {/* Add public/hero.mp4 and it plays over the photo loop. */}
        <video src="/hero.mp4" autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#04201a] via-[#04201a]/70 to-[#04201a]/30" />
      </div>
      <div className="wrap relative z-10 pb-[9svh] pt-28">
        <SplitHeading as="h1" onScroll={false} text="Better medication use, backed by evidence." className="h-display max-w-4xl text-[clamp(2.4rem,min(7vw,11svh),5.5rem)]" />
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-6 flex flex-col gap-6 border-t border-white/20 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-md text-lg text-white/85">Ask about any medicine. Hospital pharmacists answer with checked, referenced information.</p>
          <div className="flex flex-wrap gap-3">
            <Button href="/ask-the-diu" size="lg" arrow>Ask a drug question</Button>
            <a href="#todays-dose" className="rounded-full border border-white/40 px-6 py-3 font-semibold backdrop-blur hover:bg-white hover:text-[#04201a]">See today&rsquo;s dose</a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
