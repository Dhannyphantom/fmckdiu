"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";

export function Accordion({ items }: { items: { id: string; q: string; a: string }[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-2.5">
      {items.map((it) => {
        const o = open === it.id;
        return (
          <motion.div layout key={it.id} className="card overflow-hidden rounded-2xl" transition={{ layout: { duration: 0.35 } }}>
            <button className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold" aria-expanded={o} onClick={() => setOpen(o ? null : it.id)}>
              {it.q}
              <motion.span animate={{ rotate: o ? 135 : 0, backgroundColor: o ? "var(--primary)" : "var(--navy)" }} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"><Plus size={15} /></motion.span>
            </button>
            <AnimatePresence initial={false}>
              {o && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                  <p className="px-5 pb-5 text-[14.5px] leading-relaxed text-ink-2">{it.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
