"use client";
import { motion } from "motion/react";

export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (<div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="font-display text-3xl font-extrabold">{title}</h1>{sub && <p className="mt-1 text-sm text-ink-2">{sub}</p>}</div><div className="flex flex-wrap gap-2">{actions}</div></div>);
}
export const Panel = ({ title, children, className = "", right }: { title?: string; children: React.ReactNode; className?: string; right?: React.ReactNode }) => (
  <section className={`card p-5 ${className}`}>{title && <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-lg font-extrabold">{title}</h2>{right}</div>}{children}</section>
);
export function Stat({ label, value, tone = "primary", i = 0 }: { label: string; value: React.ReactNode; tone?: "primary" | "teal" | "warn" | "bad" | "ok"; i?: number }) {
  const c = { primary: "text-primary", teal: "text-teal", warn: "text-warn", bad: "text-bad", ok: "text-ok" }[tone];
  return (<motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -3 }} className="card p-4"><p className={`font-display text-3xl font-extrabold tabular-nums ${c}`}>{value}</p><p className="mt-0.5 text-[12.5px] text-ink-2">{label}</p></motion.div>);
}
export function Table({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: string }) {
  return (<div className="overflow-x-auto" data-lenis-prevent><table className="w-full text-left text-[13px]"><thead><tr className="border-b text-xs text-ink-3">{head.map((h) => <th key={h} className="whitespace-nowrap px-3 py-2.5 font-semibold">{h}</th>)}</tr></thead><tbody className="[&_td]:px-3 [&_td]:py-3 [&_tr]:border-b [&_tr:last-child]:border-0">{children}</tbody></table>{empty && <p className="py-8 text-center text-sm text-ink-3">{empty}</p>}</div>);
}
export const Loading = () => <div className="space-y-3"><div className="skeleton h-12" /><div className="skeleton h-12" /><div className="skeleton h-12" /></div>;
export const Err = ({ msg }: { msg: string }) => <p role="alert" className="rounded-xl bg-[var(--bad-tint)] p-4 text-sm font-semibold text-bad">{msg}</p>;
