"use client";
import { motion } from "motion/react";
import { Check } from "lucide-react";

export function InfographicSteps({ steps, alt }: { steps: string[]; alt: string }) {
  const h = steps.length * 96 + 20;
  return (
    <figure className="card overflow-hidden p-6 sm:p-10">
      <svg viewBox={`0 0 520 ${h}`} className="mx-auto w-full max-w-xl" role="img" aria-label={alt}>
        <motion.line x1="44" x2="44" y1="48" y2={h - 52} stroke="var(--line)" strokeWidth="4" strokeLinecap="round" />
        <motion.line x1="44" x2="44" y1="48" y2={h - 52} stroke="var(--teal)" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.8, ease: "easeInOut" }} />
        {steps.map((s, i) => (
          <motion.g key={s} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.3, duration: 0.6 }}>
            <circle cx="44" cy={48 + i * 96} r="26" fill="var(--primary)" />
            <text x="44" y={48 + i * 96 + 6} textAnchor="middle" fill="#fff" fontSize="18" fontWeight="800">{i + 1}</text>
            <rect x="90" y={48 + i * 96 - 28} width="410" height="56" rx="16" fill="var(--surface-2)" stroke="var(--line)" />
            <text x="114" y={48 + i * 96 + 7} fill="var(--ink)" fontSize="19" fontWeight="700" fontFamily="var(--font-display)">{s}</text>
          </motion.g>
        ))}
      </svg>
      <figcaption className="mt-4 flex items-start gap-2 text-sm text-ink-2"><Check size={16} className="mt-0.5 shrink-0 text-teal" />{alt}</figcaption>
    </figure>
  );
}
