"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Icon } from "@/components/motion/Pharma";

type M = { id: string; name: string; title: string; photo: string; standIn: boolean };
const onError = (e: React.SyntheticEvent<HTMLImageElement>) => { if (!e.currentTarget.src.endsWith("/placeholder.svg")) e.currentTarget.src = "/placeholder.svg"; };
const Photo = ({ m, className }: { m: M; className: string }) => <img src={m.photo} alt={m.standIn ? "Placeholder photo" : m.name} referrerPolicy="no-referrer" onError={onError} className={`object-cover ${className}`} />;

function Tilt({ m, i, onPick }: { m: M; i: number; onPick: () => void }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [14, -14])), ry = useSpring(useTransform(x, [-0.5, 0.5], [-14, 14]));
  return (
    <motion.div initial={{ opacity: 0, rotateY: -90, y: 80 }} whileInView={{ opacity: 1, rotateY: 0, y: 0 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 80, damping: 14, delay: (i % 3) * 0.12 }} style={{ perspective: 900 }} className={i % 3 === 1 ? "lg:mt-16" : ""}>
      <motion.button onClick={onPick} style={{ rotateX: rx, rotateY: ry }} whileTap={{ scale: 0.96 }}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width - 0.5); y.set((e.clientY - r.top) / r.height - 0.5); }}
        onPointerLeave={() => { x.set(0); y.set(0); }}
        className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[999px_999px_28px_28px] bg-[#04201a] text-left text-white">
        <Photo m={m} className="absolute inset-0 h-full w-full grayscale transition duration-700 group-hover:scale-110 group-hover:grayscale-0 group-focus-visible:grayscale-0" />
        <span className="absolute inset-0 bg-gradient-to-t from-[#04201a] via-transparent" />
        <span className="shine absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/25" />
        <span className="absolute inset-x-5 bottom-5"><b className="block font-display text-xl font-extrabold">{m.name}</b><span className="text-sm text-[#72d9a8]">{m.title}</span>{m.standIn && <span className="mt-1 block text-[11px] text-white/60">Placeholder photo</span>}</span>
      </motion.button>
    </motion.div>
  );
}

export function TeamShow({ team }: { team: M[] }) {
  const [at, setAt] = useState(0); 
  const still = useReducedMotion(); const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { amount: 0.25 });
  const running = inView && !still && team.length > 1;
  useEffect(() => { if (!running) return; const t = setTimeout(() => setAt((a) => (a + 1) % team.length), 5000); return () => clearTimeout(t); }, [at, running, team.length]);
  const m = team[at]; const move = (d: number) => setAt((at + d + team.length) % team.length);
  const round = "grid h-12 w-12 place-items-center rounded-full border border-white/30 hover:bg-white hover:text-[#04201a]";
  return (
    <MotionConfig reducedMotion="user">
      <section data-nav="dark" className="relative overflow-hidden bg-[#04201a] pb-20 pt-28 text-white">
        <header className="wrap text-center">
          <h1 aria-label="Our team" className="h-display text-[clamp(3rem,10vw,6.5rem)]">{"Our team".split("").map((c, i) => <motion.span key={i} aria-hidden initial={{ opacity: 0, y: 50, rotate: 12 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: i * 0.05, type: "spring", stiffness: 200, damping: 14 }} className="inline-block whitespace-pre">{c}</motion.span>)}</h1>
          <motion.span aria-hidden initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.5, duration: 0.6 }} className="mx-auto mt-3 block h-1.5 w-28 rounded-full bg-[#f5b931]" />
          <p className="mx-auto mt-5 max-w-md text-lg text-white/80">The people behind your medicine answers.</p>
        </header>
        {!m ? <p className="wrap mt-10">The team listing is coming soon.</p> : (
          <div ref={stage} className="wrap mt-12 grid scroll-mt-28 items-center gap-10 md:grid-cols-2">
            <div className="relative mx-auto aspect-square w-full max-w-md">
              <div aria-hidden className="spin absolute inset-0 rounded-full border-2 border-dashed border-[#72d9a8]/50"><span className="absolute -top-5 left-1/2 text-[#f5b931]"><Icon k="capsule" size={48} /></span><span className="absolute -bottom-5 left-1/3 text-[#fb7185]"><Icon k="molecule" size={44} /></span></div>
              <AnimatePresence initial={false}>
                <motion.div key={m.id} initial={{ clipPath: "circle(0% at 100% 50%)", rotate: 25, scale: 1.2 }} animate={{ clipPath: "circle(75% at 50% 50%)", rotate: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.8, rotate: -25 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-6 overflow-hidden rounded-full">
                  <Photo m={m} className="h-full w-full" />
                </motion.div>
              </AnimatePresence>
            </div>
            <div aria-live={running ? "off" : "polite"}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={m.id} exit={{ opacity: 0, y: -30 }} className="min-h-[200px]">
                  <p className="h-display text-4xl sm:text-6xl">{m.name.split(" ").map((w, i) => <span key={i} className="mr-3 inline-block overflow-hidden pb-1 align-bottom"><motion.span className="inline-block" initial={{ y: "110%", rotate: 8 }} animate={{ y: 0, rotate: 0 }} transition={{ delay: i * 0.08, type: "spring", stiffness: 140, damping: 16 }}>{w}</motion.span></span>)}</p>
                  <motion.p initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="mt-4 text-xl text-[#72d9a8]">{m.title}</motion.p>
                  {m.standIn && <p className="mt-2 text-xs text-white/60">Placeholder photo</p>}
                </motion.div>
              </AnimatePresence>
              <div className="mt-6 h-1 overflow-hidden rounded bg-white/15">{running && <motion.div key={at} className="h-full bg-[#f5b931]" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 5, ease: "linear" }} />}</div>
              <div className="mt-5 flex gap-3"><button className={round} onClick={() => move(-1)} aria-label="Previous member"><ChevronLeft /></button><button className={round} onClick={() => move(1)} aria-label="Next member"><ChevronRight /></button></div>
              <div className="mt-6 flex flex-wrap gap-3">{team.map((t, i) => <motion.button key={t.id} onClick={() => setAt(i)} aria-label={`Show ${t.name}`} aria-pressed={i === at} whileHover={{ y: -8, scale: 1.1 }} className={`h-14 w-14 overflow-hidden rounded-full border-2 ${i === at ? "border-[#f5b931]" : "border-transparent opacity-60"}`}><Photo m={t} className="h-full w-full" /></motion.button>)}</div>
            </div>
          </div>)}
      </section>
      <div className="wrap grid gap-6 py-20 sm:grid-cols-2 lg:grid-cols-3 lg:pb-32">
        {team.map((t, i) => <Tilt key={t.id} m={t} i={i} onPick={() => { setAt(i); stage.current?.scrollIntoView({ behavior: still ? "auto" : "smooth" }); }} />)}
      </div>
    </MotionConfig>
  );
}
