"use client";
import { useId } from "react";
import { motion } from "motion/react";

export function Tabs<T extends string>({ items, value, onChange, className = "" }: { items: { value: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void; className?: string }) {
  const id = useId();
  return (
    <div role="tablist" className={`relative inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-surface-2 p-1 ${className}`}>
      {items.map((it) => (
        <button key={it.value} role="tab" aria-selected={value === it.value} onClick={() => onChange(it.value)}
          className={`relative whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors ${value === it.value ? "text-white" : "text-ink-2 hover:text-ink"}`}>
          {value === it.value && <motion.span layoutId={`tab-${id}`} className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <span className="relative">{it.label}{it.count !== undefined && <span className="ml-1.5 opacity-70">{it.count}</span>}</span>
        </button>
      ))}
    </div>
  );
}
