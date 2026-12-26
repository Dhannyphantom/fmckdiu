"use client";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { TLink } from "@/components/motion/TLink";
import { Cover } from "./Cover";
import { StatusBadge } from "./StatusBadge";
import { fmtDate } from "@/lib/format";
import { hrefOf, typeLabel } from "@/lib/pub";
export { hrefOf, typeLabel };

export type Pub = { id: string; slug: string; title: string; type: string; category: string; summary: string; author: string; publishedAt: string; views: number; coverTheme: number; severity?: string; edition?: string; duration?: string; image?: string };

/** Standard card: photo on top, quiet text below. */
export function PubCard({ p, className = "" }: { p: Pub; className?: string }) {
  return (
    <article className={`zoom group relative flex flex-col ${className}`}>
      <div className="story-img relative aspect-[16/10] overflow-hidden"><Cover type={p.type} theme={p.coverTheme} severity={p.severity} image={p.image} slug={p.slug} className="absolute inset-0" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#0a1424] backdrop-blur">{typeLabel(p.type)}</span>
        <span className="arrow-chip absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0a1424]"><ArrowUpRight size={16} /></span></div>
      <div className="flex flex-1 flex-col gap-2 pt-4">
        <p className="text-xs font-semibold text-ink-3">{p.category}</p>
        <h3 className="font-display text-xl font-extrabold leading-snug group-hover:text-primary"><TLink href={hrefOf(p)} className="after:absolute after:inset-0">{p.title}</TLink></h3>
        <p className="line-clamp-2 text-sm text-ink-2">{p.summary}</p>
        <p className="mt-auto pt-2 text-xs text-ink-3">{fmtDate(p.publishedAt)}{p.severity ? "" : ` · ${p.author}`}</p>
      </div>
    </article>
  );
}

/** Large image-led card for the single featured item. */
export function OverlayCard({ p, className = "", big }: { p: Pub; className?: string; tall?: boolean; big?: boolean }) {
  return (
    <article className={`zoom group relative isolate overflow-hidden rounded-[26px] ${className}`}>
      <Cover type={p.type} theme={p.coverTheme} severity={p.severity} image={p.image} slug={p.slug} w={1400} className="absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
      <div className={`relative flex h-full min-h-[inherit] flex-col justify-end gap-3 p-6 text-white ${big ? "sm:p-9" : ""}`}>
        <span className="w-fit rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#0a1424]">{typeLabel(p.type)}</span>
        <h3 className={`font-display font-extrabold leading-[1.1] ${big ? "max-w-xl text-3xl sm:text-4xl" : "text-xl"}`}><TLink href={hrefOf(p)} className="after:absolute after:inset-0">{p.title}</TLink></h3>
        {big && <p className="max-w-lg text-[15px] text-white/80">{p.summary}</p>}
        <p className="text-xs text-white/70">{p.author} · {fmtDate(p.publishedAt)}</p>
      </div>
      <span className="arrow-chip absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0a1424]"><ArrowUpRight size={18} /></span>
    </article>
  );
}

/** Horizontal row: thumbnail + text. Used for secondary lists. */
export function ListCard({ p }: { p: Pub }) {
  return (
    <motion.article layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card card-hover zoom group relative grid overflow-hidden sm:grid-cols-[220px_1fr]">
      <Cover type={p.type} theme={p.coverTheme} severity={p.severity} image={p.image} slug={p.slug} className="aspect-[16/10] sm:aspect-auto sm:min-h-full" />
      <div className="flex flex-col gap-2 p-5">
        <p className="text-xs font-semibold text-ink-3">{typeLabel(p.type)} · {p.category}</p>
        <h3 className="font-display text-lg font-bold leading-snug"><TLink href={hrefOf(p)} className="after:absolute after:inset-0">{p.title}</TLink></h3>
        <p className="line-clamp-2 text-sm text-ink-2">{p.summary}</p>
        <div className="mt-auto flex items-center gap-3 pt-1 text-xs text-ink-3">{fmtDate(p.publishedAt)}{p.severity && <StatusBadge status={p.severity} label={`${p.severity} priority`} />}</div>
      </div>
    </motion.article>
  );
}

export function MiniRow({ p }: { p: Pub; i?: number }) {
  return (
    <li>
      <TLink href={hrefOf(p)} className="zoom group flex items-center gap-3.5 rounded-2xl p-2 transition-colors hover:bg-surface-2">
        <Cover type={p.type} theme={p.coverTheme} image={p.image} slug={p.slug} w={300} className="h-16 w-16 shrink-0 rounded-xl" />
        <span className="min-w-0"><span className="line-clamp-2 text-sm font-semibold leading-snug">{p.title}</span><span className="mt-0.5 block text-xs text-ink-3">{fmtDate(p.publishedAt)}</span></span>
      </TLink>
    </li>
  );
}
