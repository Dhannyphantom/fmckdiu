"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search } from "lucide-react";
import { PubCard, OverlayCard, typeLabel, type Pub } from "./PubCards";

export function PubExplorer({ items, lockType, initialType }: { items: Pub[]; lockType?: string; initialType?: string; showSlider?: boolean; showTypeTabs?: boolean }) {
  const [type, setType] = useState(lockType ?? initialType ?? "all");
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const types = useMemo(() => ["all", ...Array.from(new Set(items.map((i) => i.type)))], [items]);
  const cats = useMemo(() => Array.from(new Set(items.map((i) => i.category).filter(Boolean))), [items]);
  const list = items.filter((p) => (type === "all" || p.type === type) && (cat === "all" || p.category === cat) && (!q || `${p.title} ${p.summary} ${p.category}`.toLowerCase().includes(q.toLowerCase())));
  const lead = type === "all" && cat === "all" && !q ? list[0] : undefined;
  const chip = (on: boolean) => `relative rounded-full border px-4 py-2 text-[13px] font-semibold transition-colors ${on ? "border-transparent text-bg" : "bg-surface text-ink-2 hover:border-ink-3/50 hover:text-ink"}`;
  return (
    <div className="wrap pb-10 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {!lockType ? (
          <div className="flex flex-wrap gap-2">{types.map((t) => <button key={t} onClick={() => setType(t)} className={chip(type === t)}>{type === t && <motion.span layoutId="chip-type" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}<span className="relative">{t === "all" ? "All" : typeLabel(t)}</span></button>)}</div>
        ) : <span />}
        <div className="relative w-full sm:w-72"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search this list" aria-label="Search this list" className="input rounded-full pl-10" /></div>
      </div>
      {cats.length > 1 && <div className="mt-4 flex flex-wrap gap-2 text-[13px]">{["all", ...cats].map((c) => <button key={c} onClick={() => setCat(c)} className={`rounded-full px-3 py-1 font-semibold transition-colors ${cat === c ? "bg-primary-tint text-primary" : "text-ink-3 hover:text-ink"}`}>{c === "all" ? "All topics" : c}</button>)}</div>}
      {lead && <OverlayCard p={lead} big className="mt-8 min-h-[380px] sm:min-h-[460px]" />}
      <motion.div layout className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">{list.slice(lead ? 1 : 0).map((p) => <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.22 }}><PubCard p={p} className="h-full" /></motion.div>)}</AnimatePresence>
      </motion.div>
      {!list.length && <p className="card mt-8 p-10 text-center text-ink-2">Nothing matches. Try clearing a filter.</p>}
    </div>
  );
}
