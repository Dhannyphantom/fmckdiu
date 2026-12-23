"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Tabs } from "./Tabs";

type Sec = { id: string; label: string; items?: string[]; text?: string };
export function DrugTabs({ sections }: { sections: Sec[] }) {
  const [t, setT] = useState(sections[0].id);
  const s = sections.find((x) => x.id === t)!;
  return (
    <div>
      <Tabs items={sections.map((x) => ({ value: x.id, label: x.label }))} value={t} onChange={setT} />
      <AnimatePresence mode="wait"><motion.div key={t} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="card mt-5 p-6">
        {s.text && <p className="leading-relaxed text-ink-2">{s.text}</p>}
        {s.items && <ul className="space-y-2">{s.items.map((i) => <li key={i} className="flex gap-3 text-ink-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" />{i}</li>)}</ul>}
        {!s.text && !s.items?.length && <p className="text-ink-3">Not yet available.</p>}
      </motion.div></AnimatePresence>
    </div>
  );
}
