import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { listPublished } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { Cover } from "./Cover";
import { Markdown } from "./Markdown";
import { StatusBadge } from "./StatusBadge";
import { Actions, Comments } from "./Engage";
import { InfographicSteps } from "./InfographicSteps";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { typeLabel } from "@/lib/pub";
import { fmtDate } from "@/lib/format";
import { TLink } from "@/components/motion/TLink";
import { ArrowLeft, Download, ExternalLink } from "lucide-react";

export async function PubDetail({ slug, back }: { slug: string; back: [string, string] }) {
  await listPublished();
  const p = await db.findOne("publications", { slug, status: "published" });
  if (!p) notFound();
  await db.update("publications", p._id, { views: (p.views ?? 0) + 1 });
  const [user, settings] = await Promise.all([getUser(), getSettings()]);
  const related = (await listPublished({ category: p.category }, 4)).filter((x) => x._id !== p._id).slice(0, 3);
  const bull = p.type === "bulletin";
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.summary, datePublished: p.publishedAt, dateModified: p.updatedAt, author: { "@type": "Person", name: p.author }, publisher: { "@type": "Organization", name: "Drug Information Unit, Federal Medical Centre Keffi" } }).replace(/</g, "\\u003c") }} />
      <header data-nav="light" className="relative overflow-hidden border-b bg-bg-soft pb-10 pt-32 sm:pt-40">
        <div className="wrap relative z-10 max-w-4xl">
          <TLink href={back[1]} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft size={15} />{back[0]}</TLink>
          <div className="flex flex-wrap items-center gap-2"><span className="rounded-md bg-primary px-2.5 py-1 text-[11px] font-bold text-white">{typeLabel(p.type)}</span>{p.category && <span className="rounded-md bg-surface px-2.5 py-1 text-[11px] font-bold text-primary">{p.category}</span>}{p.isSample && <span className="rounded-md bg-warn-tint px-2.5 py-1 text-[11px] font-bold text-warn" style={{ background: "var(--warn-tint)" }}>Sample content</span>}{bull && <StatusBadge status={p.severity ?? "moderate"} label={`${p.severity ?? "moderate"} priority`} />}</div>
          <SplitHeading as="h1" onScroll={false} text={p.title} className="h-display mt-4 text-4xl sm:text-5xl" />
          <p className="mt-4 text-lg text-ink-2">{p.summary}</p>
          <dl className="mt-6 grid gap-x-8 gap-y-2 text-[13px] sm:grid-cols-2">
            <div><dt className="inline font-bold">Author: </dt><dd className="inline text-ink-2">{p.author}</dd></div><div><dt className="inline font-bold">Reviewed by: </dt><dd className="inline text-ink-2">{p.reviewer || "Pending"}</dd></div>
            <div><dt className="inline font-bold">Published: </dt><dd className="inline text-ink-2">{fmtDate(p.publishedAt)}</dd></div><div><dt className="inline font-bold">Last reviewed: </dt><dd className="inline text-ink-2">{fmtDate(p.lastReviewed)} · v{p.version}</dd></div>
          </dl>
        </div>
      </header>

      <div className="wrap grid max-w-6xl gap-10 py-10 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          {bull && (
            <Reveal className="card mb-8 overflow-hidden"><div className="grid gap-px bg-line sm:grid-cols-2">{[["Bulletin ID", p.bulletinId], ["Issuing source", p.issuingSource], ["Affected product", p.affectedProduct], ["Issue date", fmtDate(p.issueDate)], ["Geographic relevance", p.geography], ["Status", p.bulletinStatus]].map(([k, v]) => <div key={k as string} className="bg-surface p-4"><dt className="text-xs font-bold text-ink-3">{k}</dt><dd className="mt-0.5 text-sm font-semibold capitalize">{v || "—"}</dd></div>)}</div>
              <div className="border-t bg-[var(--warn-tint)] p-4 text-sm"><b>Action required: </b>{p.actionRequired || "—"}{p.sourceUrl && <a className="ml-2 inline-flex items-center gap-1 font-semibold text-primary underline" href={p.sourceUrl} target="_blank" rel="noopener noreferrer">Source <ExternalLink size={12} /></a>}</div></Reveal>
          )}
          {p.type === "infographic" && <Reveal className="mb-8"><InfographicSteps steps={p.steps ?? []} alt={p.altText || p.summary} /></Reveal>}
          {p.type === "video" && (
            <Reveal className="mb-8">{p.videoUrl?.startsWith("https://") ? <div className="aspect-video overflow-hidden rounded-2xl">{/\.(mp4|webm)$/i.test(p.videoUrl) ? <video src={p.videoUrl} controls className="h-full w-full" /> : <iframe src={p.videoUrl} title={p.title} className="h-full w-full" allowFullScreen sandbox="allow-scripts allow-same-origin allow-presentation" />}</div> : <Cover type="video" theme={p.coverTheme} className="aspect-video rounded-2xl" />}
              {p.transcript && <details className="card mt-3 p-4 text-sm"><summary className="cursor-pointer font-bold">Transcript</summary><p className="mt-2 whitespace-pre-wrap text-ink-2">{p.transcript}</p></details>}</Reveal>
          )}
          {p.type === "resource" && p.fileUrl && <a href={p.fileUrl} className="card mb-8 flex items-center gap-3 p-4 font-semibold text-primary"><Download size={18} />Download ({p.fileType || "file"})</a>}
          {p.body && <Markdown>{p.body}</Markdown>}
          {p.references?.length > 0 && <section className="mt-10"><h2 className="font-display text-xl font-extrabold">References</h2><ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-ink-2">{p.references.map((r: { authors: string; title: string; source: string; year?: number; url?: string }, i: number) => <li key={i}>{[r.authors, r.title, r.source, r.year].filter(Boolean).join(". ")}{r.url && <> <a href={r.url} className="text-primary underline" rel="noopener noreferrer" target="_blank">link</a></>}</li>)}</ol></section>}
          <p className="mt-8 rounded-2xl border bg-surface-2 p-4 text-[12.5px] text-ink-2">{settings.disclaimer}</p>
          <div className="mt-8"><Actions targetType="publication" targetId={p._id} signedIn={!!user} title={p.title} /></div>
          {!bull && <div className="mt-12"><Comments targetType="publication" targetId={p._id} signedIn={!!user} /></div>}
        </div>
        <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
          <Cover type={p.type} theme={p.coverTheme} severity={p.severity} image={p.image} slug={p.slug} w={700} className="hidden aspect-[4/3] rounded-2xl lg:block" />
          {related.length > 0 && <div className="card p-4"><b className="font-display">Related</b><ul className="mt-2 space-y-2 text-sm">{related.map((r) => <li key={r._id}><TLink className="font-semibold hover:text-primary" href={r.type === "bulletin" ? `/drug-alerts/${r.slug}` : `/publications/${r.slug}`}>{r.title}</TLink></li>)}</ul></div>}
          <TLink href="/ask-the-diu" className="card block bg-gradient-to-br from-primary to-teal p-5 text-white"><b className="font-display text-lg">Have a question about this?</b><span className="mt-1 block text-sm text-white/85">Ask the DIU a structured question.</span></TLink>
        </aside>
      </div>
    </article>
  );
}
