"use client";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";

type Opt = string | { value: string; label: string };
const DOTS = ["#f5b931", "#4ade80", "#fb7185", "#60a5fa"];

/** Capsule dropdown with keyboard support. */
export function PillSelect({ id, value, onChange, options, label, className = "" }: { id?: string; value: string; onChange: (v: string) => void; options: readonly Opt[]; label: string; className?: string }) {
  const list = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const [open, setOpen] = useState(false); const [at, setAt] = useState(0);
  const box = useRef<HTMLDivElement>(null); const uid = useId();
  const current = list.find((o) => o.value === value);
  useEffect(() => { if (!open) return; const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener("pointerdown", out); return () => document.removeEventListener("pointerdown", out); }, [open]);
  useEffect(() => { if (open) document.getElementById(`${uid}-${at}`)?.scrollIntoView({ block: "nearest" }); }, [open, at, uid]);
  const show = () => { setAt(Math.max(0, list.findIndex((o) => o.value === value))); setOpen(true); };
  const pick = (i: number) => { onChange(list[i].value); setOpen(false); };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!open) show(); else setAt((at + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length); }
    else if (open && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(at); }
    else if (open && e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === "Tab") setOpen(false);
  };
  return (
    <div ref={box} className={`relative ${className}`}>
      <button id={id} type="button" role="combobox" aria-label={`${label}: ${current?.label ?? "not chosen"}`} aria-expanded={open} aria-controls={`${uid}-list`} aria-activedescendant={open ? `${uid}-${at}` : undefined} onClick={() => (open ? setOpen(false) : show())} onKeyDown={key} className="input flex items-center gap-3 text-left">
        <span aria-hidden className="h-3 w-7 shrink-0 -rotate-45 rounded-full bg-[linear-gradient(90deg,#f5b931_50%,var(--primary-text)_50%)]" />
        <span className="min-w-0 flex-1 truncate font-semibold">{current?.label || "Choose one"}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }}><ChevronDown size={18} /></motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul id={`${uid}-list`} role="listbox" aria-label={label} data-lenis-prevent initial={{ opacity: 0, y: -10, scaleY: 0.8 }} animate={{ opacity: 1, y: 0, scaleY: 1 }} exit={{ opacity: 0, y: -8 }} style={{ originY: 0 }} className="absolute inset-x-0 top-full z-50 mt-2 max-h-64 min-w-52 overflow-y-auto rounded-3xl border-2 bg-surface p-2 shadow-2xl">
            {list.map((o, i) => (
              <motion.li key={o.value} id={`${uid}-${i}`} role="option" aria-selected={o.value === value} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 8) * 0.025 }} onPointerEnter={() => setAt(i)} onClick={() => pick(i)} className={`flex cursor-pointer items-center gap-3 rounded-full px-3 py-2.5 text-sm font-semibold ${i === at ? "bg-primary-tint" : ""}`}>
                <span aria-hidden className="h-2.5 w-5 shrink-0 rounded-full" style={{ background: DOTS[i % DOTS.length] }} /><span className="flex-1">{o.label || "Not specified"}</span>{o.value === value && <Check size={16} className="text-primary" />}
              </motion.li>))}
          </motion.ul>)}
      </AnimatePresence>
    </div>
  );
}
