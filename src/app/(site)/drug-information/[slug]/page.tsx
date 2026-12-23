import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { PageHero } from "@/components/ui/PageHero";
import { DrugTabs } from "@/components/ui/DrugTabs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Actions } from "@/components/ui/Engage";
import { Button } from "@/components/ui/Button";
import { fmtDate } from "@/lib/format";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const d = await db.findOne("drugs", { slug: (await params).slug }); return d ? { title: d.genericName, description: d.overview } : {}; }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const d = await db.findOne("drugs", { slug: (await params).slug });
  if (!d) notFound();
  const [u, s] = await Promise.all([getUser(), getSettings()]);
  const sections = [
    { id: "ov", label: "Overview", text: d.overview }, { id: "ind", label: "Indications", items: d.indications }, { id: "dose", label: "Dose & administration", text: d.dose },
    { id: "ci", label: "Contraindications", items: d.contraindications }, { id: "w", label: "Warnings", items: d.warnings }, { id: "ae", label: "Adverse effects", items: d.adverseEffects },
    { id: "int", label: "Interactions", items: d.interactions }, { id: "preg", label: "Pregnancy & lactation", text: d.pregnancy }, { id: "mon", label: "Monitoring", items: d.monitoring },
    { id: "cou", label: "Counselling", items: d.counselling }, { id: "sto", label: "Storage", text: d.storage },
  ];
  return (
    <>
      <PageHero eyebrow={d.drugClass} title={d.genericName} lead={d.brandNames?.length ? `Brand names: ${d.brandNames.join(", ")}` : undefined}>
        <div className="flex flex-wrap items-center gap-3"><StatusBadge status={d.verificationStatus === "verified" ? "verified" : "pending"} label={d.verificationStatus === "verified" ? "Reviewed" : "Pending pharmacist review"} /><span className="text-xs text-ink-3">Last reviewed {fmtDate(d.lastReviewed)}{d.isSample ? " · Sample content" : ""}</span></div>
      </PageHero>
      <div className="wrap max-w-5xl pb-10 pt-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><Actions targetType="drug" targetId={d._id} signedIn={!!u} title={d.genericName} /><Button href="/ask-the-diu" arrow>Ask about {d.genericName}</Button></div>
        <DrugTabs sections={sections} />
        {d.references?.length > 0 && <section className="mt-8"><h2 className="font-display text-xl font-extrabold">References</h2><ol className="mt-2 list-decimal pl-5 text-sm text-ink-2">{d.references.map((r: { authors: string; title: string; source: string; year?: number }, i: number) => <li key={i}>{[r.authors, r.title, r.source, r.year].filter(Boolean).join(". ")}</li>)}</ol></section>}
        <p className="mt-8 rounded-2xl border bg-surface-2 p-4 text-[12.5px] text-ink-2">{s.disclaimer} Doses shown are typical adult references and must be checked against current local guidelines and the product label.</p>
      </div>
    </>
  );
}
