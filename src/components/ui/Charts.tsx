"use client";
import { motion } from "motion/react";

type D = { label: string; value: number };

export function LineChart({ data, height = 180 }: { data: D[]; height?: number }) {
  if (!data.length) return <Empty />;
  const w = 600, pad = 24;
  const max = Math.max(...data.map((d) => d.value), 1);
  const pts = data.map((d, i) => [pad + (i * (w - pad * 2)) / Math.max(data.length - 1, 1), height - pad - (d.value / max) * (height - pad * 2)]);
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  const area = `${path} L${pts[pts.length - 1][0]},${height - pad} L${pts[0][0]},${height - pad} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full" role="img" aria-label={`Trend chart, ${data.length} points, peak ${max}`}>
      <defs><linearGradient id="lc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--primary)" stopOpacity=".28" /><stop offset="1" stopColor="var(--primary)" stopOpacity="0" /></linearGradient></defs>
      {[0, 0.5, 1].map((t) => <line key={t} x1={pad} x2={w - pad} y1={height - pad - t * (height - pad * 2)} y2={height - pad - t * (height - pad * 2)} stroke="var(--line)" strokeDasharray="3 5" />)}
      <motion.path d={area} fill="url(#lc)" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.5, duration: 0.8 }} />
      <motion.path d={path} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease: "easeInOut" }} />
      {pts.map((p, i) => <motion.circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill="var(--surface)" stroke="var(--primary)" strokeWidth="2" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.8 + i * 0.04 }}><title>{`${data[i].label}: ${data[i].value}`}</title></motion.circle>)}
      <text x={pad} y={height - 4} fontSize="10" fill="var(--ink-3)">{data[0].label}</text>
      <text x={w - pad} y={height - 4} fontSize="10" fill="var(--ink-3)" textAnchor="end">{data[data.length - 1].label}</text>
    </svg>
  );
}

export function BarList({ data, color = "var(--primary)", max: m }: { data: D[]; color?: string; max?: number }) {
  if (!data.length) return <Empty />;
  const max = m ?? Math.max(...data.map((d) => d.value), 1);
  return (
    <ul className="flex flex-col gap-2.5">
      {data.slice(0, 8).map((d, i) => (
        <li key={d.label} className="text-[13px]">
          <div className="mb-1 flex justify-between gap-3"><span className="truncate text-ink-2">{d.label}</span><span className="font-semibold tabular-nums">{d.value}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} whileInView={{ width: `${(d.value / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Donut({ data }: { data: D[] }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  if (!total) return <Empty />;
  const cols = ["var(--primary)", "var(--teal)", "#7c9cff", "#f59e0b", "#94a3b8"];
  const r = 52, c = 2 * Math.PI * r;
  let off = 0;
  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 140 140" className="h-32 w-32 shrink-0 -rotate-90" role="img" aria-label="Distribution chart">
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="18" />
        {data.slice(0, 5).map((d, i) => {
          const len = (d.value / total) * c, el = (
            <motion.circle key={d.label} cx="70" cy="70" r={r} fill="none" stroke={cols[i]} strokeWidth="18" strokeDasharray={`${len} ${c}`} strokeDashoffset={-off}
              initial={{ strokeDasharray: `0 ${c}` }} whileInView={{ strokeDasharray: `${len} ${c}` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.15 }} />
          );
          off += len; return el;
        })}
      </svg>
      <ul className="flex flex-col gap-1.5 text-[13px]">
        {data.slice(0, 5).map((d, i) => <li key={d.label} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: cols[i] }} />{d.label} <b className="tabular-nums">{d.value}</b></li>)}
      </ul>
    </div>
  );
}

const Empty = () => <p className="py-6 text-center text-sm text-ink-3">No data for this period yet.</p>;
