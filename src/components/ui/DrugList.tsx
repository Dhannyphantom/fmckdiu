"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, Pill } from "lucide-react";
import { TLink } from "@/components/motion/TLink";

type D = { slug: string; genericName: string; brandNames: string[]; drugClass: string; dosageForms: string[] };
export function DrugList({ drugs }: { drugs: D[] }) {
  const [q, setQ] = useState(""); const [letter, setLetter] = useState("");
  const letters = Array.from(new Set(drugs.map((d) => d.genericName[0].toUpperCase()))).sort();
  const list = drugs.filter((d) => (!letter || d.genericName[0].toUpperCase() === letter) && `${d.genericName} ${d.brandNames.join(" ")} ${d.drugClass}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="wrap pb-10 pt-6">
      <div className="relative max-w-xl"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search generic name, brand or class" aria-label="Search drugs" className="input rounded-full py-3.5 pl-12" /></div>
      <div className="mt-4 flex flex-wrap gap-1.5">{["", ...letters].map((l) => <button key={l || "all"} onClick={() => setLetter(l)} className={`h-9 min-w-9 rounded-full px-3 text-sm font-semibold ${letter === l ? "bg-primary text-white" : "bg-surface-2 hover:bg-primary-tint"}`}>{l || "All"}</button>)}</div>
      <motion.div layout className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">{list.map((d) => (
          <motion.div layout key={d.slug} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }} whileHover={{ y: -4 }}>
            <TLink href={`/drug-information/${d.slug}`} className="card flex h-full flex-col gap-2 p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-tint text-teal"><Pill size={19} /></span><b className="font-display text-lg font-extrabold">{d.genericName}</b><span className="text-sm text-ink-2">{d.drugClass}</span>{d.brandNames.length > 0 && <span className="text-xs text-ink-3">Brands: {d.brandNames.join(", ")}</span>}<span className="mt-auto pt-2 text-xs text-ink-3">{d.dosageForms.join(" · ")}</span></TLink>
          </motion.div>))}</AnimatePresence>
      </motion.div>
      {!list.length && <p className="mt-8 card p-8 text-center text-ink-2">Not in the library yet. <TLink href="/ask-the-diu" className="font-semibold text-primary underline">Ask the DIU</TLink>.</p>}
    </div>
  );
}
