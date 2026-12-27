"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

/** Prescription-pad frame: a capsule helper fills up as the form is completed and shuts its eyes for passwords. */
export function RxForm({ children, title }: { children: React.ReactNode; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(0); const [shy, setShy] = useState(false);
  const measure = () => {
    const all = Array.from(ref.current?.querySelectorAll<HTMLInputElement>("input[required], textarea[required], input[type=checkbox][required]") ?? []);
    setDone(all.length ? all.filter((e) => (e.type === "checkbox" ? e.checked : e.value.trim() && e.validity.valid)).length / all.length : 0);
  };
  useEffect(measure);
  const mood = shy ? "No peeking!" : done === 1 ? "Ready to dispense!" : done > 0 ? "Looking good, keep going." : "Let’s fill this prescription.";
  return (
    <div ref={ref} onInput={measure} onChange={measure} onFocus={(e) => setShy((e.target as HTMLInputElement).type === "password")} onBlur={() => setShy(false)} className="rx rounded-[28px] border-2 bg-surface">
      <div className="flex items-center gap-4 rounded-t-[26px] bg-[#04201a] p-5 text-white">
        <motion.svg aria-hidden width="62" height="62" viewBox="0 0 64 64" className="shrink-0" animate={done === 1 ? { rotate: [0, -14, 14, -8, 0], y: [0, -8, 0] } : { rotate: -8 + done * 16 }} transition={{ duration: 0.6 }}>
          <rect x="14" y="3" width="36" height="58" rx="18" fill="#fff" /><path d="M14 33h36v10a18 18 0 0 1-36 0z" fill="#f5b931" />
          <g stroke="#04201a" strokeWidth="3" strokeLinecap="round" fill="none">
            {shy ? <path d="M22 20h7M35 20h7" /> : <><circle cx="25.5" cy="20" r="1.5" /><circle cx="38.5" cy="20" r="1.5" /></>}
            <motion.path animate={{ d: `M26 27Q32 ${27 + done * 8} 38 27` }} initial={false} />
          </g>
        </motion.svg>
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-extrabold">{title}</p>
          <p className="text-sm text-[#72d9a8]" aria-live="polite">{mood}</p>
          <div role="progressbar" aria-label="Form completion" aria-valuenow={Math.round(done * 100)} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-3 overflow-hidden rounded-full bg-white/15"><motion.div className="pills h-full rounded-full bg-[#f5b931]" initial={false} animate={{ width: `${done * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 18 }} /></div>
        </div>
        <span aria-hidden className="hidden font-serif text-6xl italic text-white/20 sm:block">Rx</span>
      </div>
      <div className="perforation" aria-hidden />
      <div className="p-5 sm:p-8">{children}</div>
    </div>
  );
}
