"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, Plus, Search } from "lucide-react";
import { PillSelect } from "./PillSelect";
import { Cover } from "./Cover";
import { hrefOf, typeLabel, type Pub } from "./PubCards";
import { TLink } from "@/components/motion/TLink";
import { Icon, PharmaScene } from "@/components/motion/Pharma";
import { fmtDate } from "@/lib/format";

const TINTS = ["#f5b931", "#4ade80", "#fb7185", "#60a5fa"];
const EASE = [0.22, 1, 0.36, 1] as const;

function Row({ p, i }: { p: Pub; i: number }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const flip = i % 2 === 1; const tint = TINTS[i % TINTS.length];
  return (
    <motion.article ref={ref} initial="hide" whileInView="show" whileHover="hover" viewport={{ once: true, amount: 0.25 }} className="group relative grid items-center gap-8 md:grid-cols-2 md:gap-24">
      <motion.div variants={{ hide: { opacity: 0, x: flip ? 90 : -90, rotate: flip ? 8 : -8 }, show: { opacity: 1, x: 0, rotate: 0 }, hover: { rotate: flip ? -2 : 2 } }} transition={{ duration: 0.9, ease: EASE }} className={`relative ${flip ? "md:order-2" : ""}`}>
        <span aria-hidden className={`absolute inset-0 rounded-[999px] transition-transform duration-500 ${flip ? "group-hover:translate-x-4" : "group-hover:-translate-x-4"} group-hover:translate-y-4`} style={{ background: tint }} />
        <div className="relative aspect-[16/11] overflow-hidden rounded-[999px]">
          <motion.div style={{ y }} className="absolute -inset-y-[10%] inset-x-0"><Cover type={p.type} theme={p.coverTheme} severity={p.severity} image={p.image} slug={p.slug} w={1000} className="absolute inset-0" /></motion.div>
        </div>
        <motion.span aria-hidden variants={{ hide: { scale: 0 }, show: { scale: 1 }, hover: { rotate: 180, scale: 1.15 } }} transition={{ type: "spring", delay: 0.2 }} className={`absolute -top-4 grid h-20 w-20 place-items-center rounded-full bg-[#04201a] ${flip ? "left-2" : "right-2"}`} style={{ color: tint }}><Icon k={(["capsule", "molecule", "tablet", "blister"] as const)[i % 4]} size={42} /></motion.span>
      </motion.div>
      <motion.div variants={{ hide: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.6 } } }}>
        <p className="flex flex-wrap items-center gap-3 text-sm font-semibold text-ink-3"><span className="rounded-full px-3 py-1 font-bold text-[#04201a]" style={{ background: tint }}>{typeLabel(p.type)}</span>{p.category}</p>
        <h2 className="h-display mt-4 text-3xl sm:text-4xl"><TLink href={hrefOf(p)} className="after:absolute after:inset-0">{p.title}</TLink></h2>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-2">{p.summary}</p>
        <div className="mt-6 flex items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-white transition-all duration-300 group-hover:w-24"><ArrowUpRight /></span><span className="text-sm text-ink-3">{p.author}<br />{fmtDate(p.publishedAt)}</span></div>
      </motion.div>
    </motion.article>
  );
}

export function PubShelf({ items, initialType }: { items: Pub[]; initialType?: string }) {
  const [type, setType] = useState(initialType ?? "all");
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(4);
  const types = ["all", ...new Set(items.map((i) => i.type))];
  const cats = [...new Set(items.map((i) => i.category).filter(Boolean))];
  const list = items.filter((p) => (type === "all" || p.type === type) && (cat === "all" || p.category === cat) && `${p.title} ${p.summary} ${p.category}`.toLowerCase().includes(q.trim().toLowerCase()));
  const { scrollYProgress } = useScroll();
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const pick = (fn: () => void) => { fn(); setShown(4); };
  return (
    <MotionConfig reducedMotion="user">
      <header data-nav="dark" className="relative overflow-hidden rounded-b-[48px] bg-[#04201a] pb-14 pt-32 text-white">
        <div className="wrap grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h1 className="h-display text-[clamp(2.8rem,7vw,5.5rem)]">{["Evidence", "written", "for", "impact"].map((w, i) => <motion.span key={w} initial={{ opacity: 0, y: 60, rotate: 6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: i * 0.1, type: "spring", stiffness: 130, damping: 15 }} className="mr-[0.25em] inline-block">{w}</motion.span>)}</h1>
            <p className="mt-5 max-w-md text-lg text-white/80">Articles, newsletters, videos and downloads from the DIU pharmacists.</p>
          </div>
          <div className="hidden md:block"><PharmaScene /></div>
        </div>
      </header>

      <div className="wrap pt-10">
        <div role="group" aria-label="Publication type" className="flex flex-wrap justify-center gap-3">
          {types.map((t) => (
            <motion.button key={t} whileHover={{ y: -4 }} whileTap={{ scale: 0.94 }} aria-pressed={type === t} onClick={() => pick(() => setType(t))} className={`relative rounded-full border-2 px-6 py-3 font-bold transition-colors ${type === t ? "border-transparent text-white" : "bg-surface text-ink-2"}`}>
              {type === t && <motion.span layoutId="shelf-pill" className="absolute -inset-0.5 rounded-full bg-primary" />}<span className="relative">{t === "all" ? "Everything" : typeLabel(t)}</span>
            </motion.button>))}
        </div>
        <div className="mx-auto mt-5 flex max-w-2xl flex-col gap-3 sm:flex-row">
          <div className="relative flex-1"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" /><input value={q} onChange={(e) => pick(() => setQ(e.target.value))} placeholder="Search publications" aria-label="Search publications" className="input pl-11" /></div>
          {cats.length > 1 && <PillSelect label="Topic" value={cat} onChange={(v) => pick(() => setCat(v))} options={[{ value: "all", label: "All topics" }, ...cats]} className="sm:w-60" />}
        </div>
      </div>

      <div className="wrap relative py-24">
        <div aria-hidden className="absolute bottom-24 left-1/2 top-24 hidden w-3 -translate-x-1/2 overflow-hidden rounded-full bg-surface-2 md:block"><motion.div style={{ scaleY: fill }} className="h-full w-full origin-top bg-gradient-to-b from-[#f5b931] to-primary" /></div>
        <div key={`${type}-${cat}`} className="flex flex-col gap-28">
          <AnimatePresence>{list.slice(0, shown).map((p, i) => <Row key={p.id} p={p} i={i} />)}</AnimatePresence>
        </div>
        {!list.length && <p className="card p-12 text-center text-ink-2">Nothing on this shelf. Try another type or search.</p>}
        {list.length > shown && <div className="mt-24 text-center"><motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }} onClick={() => setShown(shown + 4)} className="relative inline-flex items-center gap-2 rounded-full bg-[#f5b931] px-10 py-5 text-lg font-extrabold text-[#04201a]"><Plus strokeWidth={3} />Dispense more</motion.button></div>}
      </div>
    </MotionConfig>
  );
}
