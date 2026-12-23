"use client";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bold, Italic, Heading2, List, Link2, Quote, Plus, Trash2 } from "lucide-react";
import { api, useFetch } from "@/lib/client";
import { Field, Area, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { Panel, Loading, Err, PageHead } from "./kit";
import { PUBLICATION_TYPES, PUB_CATEGORIES } from "@/lib/constants";
import { fmtDate } from "@/lib/format";
import { useToast, useTransitionNav } from "@/components/motion/Providers";

/* eslint-disable @typescript-eslint/no-explicit-any */
const blank: any = { title: "", slug: "", type: "article", summary: "", body: "", category: PUB_CATEGORIES[0], tags: [], coverTheme: 0, references: [], reviewer: "", seoDescription: "" };
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);

export function ContentEditor({ id }: { id: string }) {
  const isNew = id === "new";
  const { data, error, loading, reload } = useFetch<any>(isNew ? null : `/api/admin/publications/${id}`);
  if (!isNew && error) return <Err msg={error} />;
  if (!isNew && loading && !data) return <Loading />;
  return <Form key={data?.updatedAt ?? "n"} initial={isNew ? blank : data} isNew={isNew} reload={reload} />;
}

function Form({ initial, isNew, reload }: { initial: any; isNew: boolean; reload: () => void }) {
  const toast = useToast(); const go = useTransitionNav();
  const [f, setF] = useState<any>({ ...initial, tags: (initial.tags ?? []).join(", ") });
  const [view, setView] = useState("edit"); const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState<null | "revision" | "schedule" | "archive" | "withdraw">(null); const [txt, setTxt] = useState("");
  const set = (k: string, v: unknown) => setF((x: any) => ({ ...x, [k]: v }));
  const live = initial.status === "published";
  const payload = () => {
    const keys = ["title", "slug", "type", "summary", "body", "category", "reviewer", "coverTheme", "seoDescription", "image", "references", "bulletinId", "issuingSource", "affectedProduct", "severity", "actionRequired", "issueDate", "bulletinStatus", "geography", "sourceUrl", "steps", "altText", "videoUrl", "duration", "transcript", "edition", "fileUrl", "fileType"];
    const p: any = { tags: String(f.tags).split(",").map((t) => t.trim()).filter(Boolean) };
    for (const k of keys) if (f[k] !== undefined && f[k] !== null && f[k] !== "") p[k] = f[k];
    if (!p.slug) p.slug = slugify(f.title);
    return p;
  };
  async function save() {
    setBusy(true);
    try {
      if (isNew) { const r = await api<any>("/api/admin/publications", { body: payload() }); toast("Draft created"); go(`/admin/content/${r._id}`); }
      else { await api(`/api/admin/publications/${initial._id}`, { method: "PATCH", body: payload() }); toast("Saved"); reload(); }
    } catch (x) { toast((x as Error).message, "error"); }
    setBusy(false);
  }
  async function wf(action: string, body: object = {}, ok = "Done") {
    setBusy(true);
    try { if (!isNew) await api(`/api/admin/publications/${initial._id}`, { method: "PATCH", body: payload() }); await api(`/api/admin/publications/${initial._id}/${action}`, { body }); toast(ok); setModal(null); setTxt(""); if (action === "delete") go("/admin/content"); else reload(); }
    catch (x) { toast((x as Error).message, "error"); }
    setBusy(false);
  }
  const wrap = (a: string, b = a) => { const t = document.getElementById("md") as HTMLTextAreaElement; const s = t.selectionStart, e = t.selectionEnd; const sel = f.body.slice(s, e) || "text"; set("body", `${f.body.slice(0, s)}${a}${sel}${b}${f.body.slice(e)}`); };
  const line = (p: string) => set("body", `${f.body}${f.body && !f.body.endsWith("\n") ? "\n" : ""}${p}`);
  const T = f.type;
  return (
    <>
      <PageHead title={isNew ? "Create publication" : f.title || "Edit publication"} sub={isNew ? "Drafts are private until approved and published." : `v${initial.version} · by ${initial.author} · updated ${fmtDate(initial.updatedAt, true)}`} actions={!isNew && <StatusBadge status={initial.status} />} />
      {live && <p className="mb-4 rounded-xl bg-[var(--warn-tint)] p-3 text-sm font-semibold text-warn">This content is live. Saving updates it immediately and creates a new version.</p>}
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col gap-6">
          <Panel title="Details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" required className="sm:col-span-2" value={f.title} onChange={(e) => { set("title", e.target.value); if (isNew && !f.slugTouched) set("slug", slugify(e.target.value)); }} />
              <Select label="Type" value={f.type} disabled={!isNew} onChange={(e) => set("type", e.target.value)} options={PUBLICATION_TYPES.map((t) => ({ value: t.value, label: t.label }))} />
              <Select label="Category" value={f.category} onChange={(e) => set("category", e.target.value)} options={PUB_CATEGORIES} />
              <Field label="Slug" value={f.slug} onChange={(e) => { set("slug", e.target.value); set("slugTouched", true); }} hint="Lowercase letters, numbers and hyphens." />
              <Field label="Tags (comma separated)" value={f.tags} onChange={(e) => set("tags", e.target.value)} />
              <Area label="Summary" className="sm:col-span-2" rows={2} value={f.summary} onChange={(e) => set("summary", e.target.value)} hint={`${f.summary.length}/400`} maxLength={400} />
              <Select label="Cover style" value={String(f.coverTheme)} onChange={(e) => set("coverTheme", Number(e.target.value))} options={[0, 1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `Style ${n + 1}` }))} /><Field label="SEO description" value={f.seoDescription ?? ""} onChange={(e) => set("seoDescription", e.target.value)} /><Field label="Cover image URL (https, e.g. Pexels)" className="sm:col-span-2" value={f.image ?? ""} onChange={(e) => set("image", e.target.value)} hint="Leave blank to use an automatic photo." />
            </div>
          </Panel>
          {T === "bulletin" && <Panel title="Bulletin details"><div className="grid gap-4 sm:grid-cols-2"><Field label="Bulletin ID" value={f.bulletinId ?? ""} onChange={(e) => set("bulletinId", e.target.value)} /><Field label="Issuing authority / source" value={f.issuingSource ?? ""} onChange={(e) => set("issuingSource", e.target.value)} /><Field label="Affected product" value={f.affectedProduct ?? ""} onChange={(e) => set("affectedProduct", e.target.value)} /><Select label="Severity" value={f.severity ?? "moderate"} onChange={(e) => set("severity", e.target.value)} options={["high", "moderate", "low"]} /><Field label="Issue date" type="date" value={f.issueDate ?? ""} onChange={(e) => set("issueDate", e.target.value)} /><Select label="Status" value={f.bulletinStatus ?? "active"} onChange={(e) => set("bulletinStatus", e.target.value)} options={["active", "updated", "withdrawn"]} /><Field label="Geographic relevance" value={f.geography ?? ""} onChange={(e) => set("geography", e.target.value)} /><Field label="Source link" value={f.sourceUrl ?? ""} onChange={(e) => set("sourceUrl", e.target.value)} /><Area label="Action required" className="sm:col-span-2" rows={2} value={f.actionRequired ?? ""} onChange={(e) => set("actionRequired", e.target.value)} /></div></Panel>}
          {T === "infographic" && <Panel title="Infographic"><Area label="Steps (one per line)" rows={5} value={(f.steps ?? []).join("\n")} onChange={(e) => set("steps", e.target.value.split("\n").filter(Boolean))} /><Field className="mt-3" label="Accessible text description" value={f.altText ?? ""} onChange={(e) => set("altText", e.target.value)} /></Panel>}
          {T === "video" && <Panel title="Video"><div className="grid gap-4 sm:grid-cols-2"><Field label="Embed URL (https)" value={f.videoUrl ?? ""} onChange={(e) => set("videoUrl", e.target.value)} /><Field label="Duration" value={f.duration ?? ""} onChange={(e) => set("duration", e.target.value)} /><Area label="Captions / transcript" className="sm:col-span-2" rows={4} value={f.transcript ?? ""} onChange={(e) => set("transcript", e.target.value)} /></div></Panel>}
          {T === "newsletter" && <Panel title="Newsletter"><Field label="Edition" value={f.edition ?? ""} onChange={(e) => set("edition", e.target.value)} /></Panel>}
          {T === "resource" && <Panel title="Downloadable resource"><div className="grid gap-4 sm:grid-cols-2"><Field label="File URL" value={f.fileUrl ?? ""} onChange={(e) => set("fileUrl", e.target.value)} /><Field label="File type" value={f.fileType ?? ""} onChange={(e) => set("fileType", e.target.value)} /></div></Panel>}
          <Panel title="Body" right={<Tabs items={[{ value: "edit", label: "Write" }, { value: "preview", label: "Preview" }]} value={view} onChange={setView} />}>
            {view === "edit" ? (<>
              <div className="mb-2 flex gap-1" role="toolbar" aria-label="Formatting">{[[Bold, "Bold", () => wrap("**")], [Italic, "Italic", () => wrap("_")], [Heading2, "Heading", () => line("\n## Heading\n")], [List, "List", () => line("\n- item\n")], [Quote, "Quote", () => line("\n> quote\n")], [Link2, "Link", () => wrap("[", "](https://)")]].map(([I, l, fn]) => { const Ic = I as React.ElementType; return <button key={l as string} type="button" aria-label={l as string} onClick={fn as () => void} className="rounded-lg border p-2 hover:bg-surface-2"><Ic size={15} /></button>; })}</div>
              <textarea id="md" className="input min-h-80 font-mono text-[13px]" value={f.body} onChange={(e) => set("body", e.target.value)} aria-label="Body (Markdown)" />
            </>) : <div className="prose-diu min-h-80"><ReactMarkdown remarkPlugins={[remarkGfm]}>{f.body || "*Nothing to preview yet.*"}</ReactMarkdown></div>}
          </Panel>
          <Panel title="References">
            {(f.references ?? []).map((r: any, i: number) => <div key={i} className="mb-2 grid gap-2 sm:grid-cols-[1.4fr_1fr_80px_auto]"><input className="input" placeholder="Title" value={r.title} onChange={(e) => set("references", f.references.map((x: any, k: number) => (k === i ? { ...x, title: e.target.value } : x)))} /><input className="input" placeholder="Source" value={r.source} onChange={(e) => set("references", f.references.map((x: any, k: number) => (k === i ? { ...x, source: e.target.value } : x)))} /><input className="input" type="number" placeholder="Year" value={r.year ?? ""} onChange={(e) => set("references", f.references.map((x: any, k: number) => (k === i ? { ...x, year: e.target.value ? +e.target.value : undefined } : x)))} /><button aria-label="Remove" onClick={() => set("references", f.references.filter((_: any, k: number) => k !== i))}><Trash2 size={16} className="text-ink-3" /></button></div>)}
            <button className="flex items-center gap-1 text-xs font-semibold text-primary" onClick={() => set("references", [...(f.references ?? []), { authors: "", title: "", source: "" }])}><Plus size={13} />Add reference</button>
          </Panel>
        </div>
        <div className="flex flex-col gap-6">
          <Panel title="Editorial workflow">
            <div className="flex flex-wrap gap-2">
              <Button size="sm" loading={busy} onClick={save}>{isNew ? "Create draft" : "Save"}</Button>
              {!isNew && ["draft", "revision-requested"].includes(initial.status) && <Button size="sm" variant="soft" onClick={() => wf("submit-review", {}, "Submitted for review")}>Submit for review</Button>}
              {!isNew && initial.status === "in-review" && <><Button size="sm" variant="teal" onClick={() => wf("approve", {}, "Approved")}>Approve</Button><Button size="sm" variant="ghost" onClick={() => setModal("revision")}>Request revision</Button></>}
              {!isNew && initial.status === "approved" && <><Button size="sm" onClick={() => wf("publish", {}, "Published")}>Publish now</Button><Button size="sm" variant="ghost" onClick={() => setModal("schedule")}>Schedule</Button></>}
              {!isNew && initial.status === "scheduled" && <><Button size="sm" onClick={() => wf("publish", {}, "Published")}>Publish now</Button><Button size="sm" variant="ghost" onClick={() => wf("unschedule", {}, "Unscheduled")}>Cancel schedule</Button></>}
              {!isNew && initial.status === "published" && <><Button size="sm" variant="ghost" onClick={() => setModal("archive")}>Archive</Button><Button size="sm" variant="danger" onClick={() => setModal("withdraw")}>Withdraw</Button></>}
              {!isNew && ["draft", "archived", "withdrawn"].includes(initial.status) && <Button size="sm" variant="ghost" onClick={() => wf("delete", {}, "Deleted")}>Delete</Button>}
            </div>
            <p className="mt-3 text-xs text-ink-3">Clinical content needs an independent reviewer: you cannot approve content you authored. Bulletins require a designated approver.</p>
            {initial.reviewComments?.length > 0 && <div className="mt-4 rounded-xl bg-[var(--warn-tint)] p-3 text-sm"><b>Review comments</b>{initial.reviewComments.map((c: any, i: number) => <p key={i}>• {c.text} <span className="text-xs text-ink-3">({c.by})</span></p>)}</div>}
          </Panel>
          {!isNew && <Panel title="Change history"><ol className="space-y-2 text-sm">{(initial.history ?? []).slice(0, 12).map((h: any, i: number) => <li key={i}><b>{h.action}</b> <span className="text-ink-3">· {h.by} · {fmtDate(h.at, true)}</span>{h.note && <span className="block text-xs text-ink-2">{h.note}</span>}</li>)}</ol>{initial.versions?.length > 0 && <p className="mt-3 text-xs text-ink-3">{initial.versions.length} earlier version(s) retained.</p>}</Panel>}
        </div>
      </div>
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === "schedule" ? "Schedule publication" : modal === "revision" ? "Request revision" : modal === "archive" ? "Archive" : "Withdraw"}>
        {modal === "schedule" ? <Field label="Publish at" type="datetime-local" value={txt} onChange={(e) => setTxt(e.target.value)} /> : <Area label={modal === "revision" ? "What needs to change?" : "Reason (recorded)"} value={txt} onChange={(e) => setTxt(e.target.value)} />}
        <Button className="mt-3" loading={busy} onClick={() => modal === "schedule" ? wf("schedule", { at: new Date(txt).toISOString() }, "Scheduled") : modal === "revision" ? wf("request-revision", { comments: txt }, "Returned for revision") : wf(modal!, { reason: txt }, "Done")}>Confirm</Button>
      </Modal>
    </>
  );
}
