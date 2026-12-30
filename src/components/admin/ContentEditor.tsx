"use client";
import { useState } from "react";
import { RichEditor } from "./RichEditor";
import { px, HERO } from "@/lib/images";
import { Cover } from "@/components/ui/Cover";
import { MediaInput } from "./MediaInput";
import { Plus, Trash2 } from "lucide-react";
import { api, useFetch } from "@/lib/client";
import { Field, Area, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { Panel, Loading, Err, PageHead } from "./kit";
import { PUBLICATION_TYPES, PUB_CATEGORIES } from "@/lib/constants";
import { fmtDate } from "@/lib/format";
import { useToast, useTransitionNav } from "@/components/motion/Providers";

/* eslint-disable @typescript-eslint/no-explicit-any */
const STOCK = [HERO.main, HERO.lab, HERO.pills, HERO.consult, "19471014", "9629685"].map((id) => px(id));
const blank: any = { title: "", slug: "", type: "article", summary: "", body: "", category: PUB_CATEGORIES[0], tags: [], coverTheme: 0, references: [], reviewer: "", seoDescription: "" };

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
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState<null | "revision" | "schedule" | "archive" | "withdraw">(null); const [txt, setTxt] = useState("");
  const set = (k: string, v: unknown) => setF((x: any) => ({ ...x, [k]: v }));
  const live = initial.status === "published";
  const payload = () => {
    const keys = ["title", "slug", "type", "summary", "body", "category", "reviewer", "coverTheme", "seoDescription", "image", "references", "bulletinId", "issuingSource", "affectedProduct", "severity", "actionRequired", "issueDate", "bulletinStatus", "geography", "sourceUrl", "steps", "altText", "videoUrl", "duration", "transcript", "edition", "fileUrl", "fileType"];
    const p: any = { tags: String(f.tags).split(",").map((t) => t.trim()).filter(Boolean) };
    for (const k of keys) if (f[k] !== undefined && f[k] !== null && f[k] !== "") p[k] = f[k];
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
  const T = f.type;
  return (
    <>
      <PageHead title={isNew ? "Create publication" : f.title || "Edit publication"} sub={isNew ? "Drafts are private until approved and published." : `v${initial.version} · by ${initial.author} · updated ${fmtDate(initial.updatedAt, true)}`} actions={!isNew && <StatusBadge status={initial.status} />} />
      {live && <p className="mb-4 rounded-xl bg-[var(--warn-tint)] p-3 text-sm font-semibold text-warn">This content is live. Saving updates it immediately and creates a new version.</p>}
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <div className="flex flex-col gap-6">
          <Panel title="Details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" required className="sm:col-span-2" value={f.title} onChange={(e) => { set("title", e.target.value) }} />
              <Select label="Type" value={f.type} disabled={!isNew} onChange={(e) => set("type", e.target.value)} options={PUBLICATION_TYPES.map((t) => ({ value: t.value, label: t.label }))} />
              <Select label="Category" value={f.category} onChange={(e) => set("category", e.target.value)} options={PUB_CATEGORIES} />
              <Area label="Summary" className="sm:col-span-2" rows={2} value={f.summary} onChange={(e) => set("summary", e.target.value)} hint={`${f.summary.length}/400`} maxLength={400} />
              <div className="sm:col-span-2"><span className="label">Cover image</span>
                <Cover type={f.type} theme={f.coverTheme} image={f.image} slug={f.slug} w={800} className="mt-2 aspect-[16/7] rounded-2xl" />
                <p className="mb-2 mt-3 text-sm text-ink-3">Pick a stock photo, or add your own below.</p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">{STOCK.map((url, n) => <button type="button" key={url} aria-pressed={f.image === url} aria-label={`Stock photo ${n + 1}`} onClick={() => set("image", url)} className={`overflow-hidden rounded-xl border-4 ${f.image === url ? "border-[#f5b931]" : "border-transparent"}`}><Cover type={f.type} image={url} w={240} className="aspect-[4/3]" /></button>)}</div></div>
              <MediaInput label="Your own image" accept="image/*" value={f.image ?? ""} onChange={(v) => set("image", v)} />
            </div>
          </Panel>
          {T === "bulletin" && <Panel title="Bulletin details"><div className="grid gap-4 sm:grid-cols-2"><Field label="Bulletin ID" value={f.bulletinId ?? ""} onChange={(e) => set("bulletinId", e.target.value)} /><Field label="Issuing authority / source" value={f.issuingSource ?? ""} onChange={(e) => set("issuingSource", e.target.value)} /><Field label="Affected product" value={f.affectedProduct ?? ""} onChange={(e) => set("affectedProduct", e.target.value)} /><Select label="Severity" value={f.severity ?? "moderate"} onChange={(e) => set("severity", e.target.value)} options={["high", "moderate", "low"]} /><Field label="Issue date" type="date" value={f.issueDate ?? ""} onChange={(e) => set("issueDate", e.target.value)} /><Select label="Status" value={f.bulletinStatus ?? "active"} onChange={(e) => set("bulletinStatus", e.target.value)} options={["active", "updated", "withdrawn"]} /><Field label="Geographic relevance" value={f.geography ?? ""} onChange={(e) => set("geography", e.target.value)} /><Field label="Source link" value={f.sourceUrl ?? ""} onChange={(e) => set("sourceUrl", e.target.value)} /><Area label="Action required" className="sm:col-span-2" rows={2} value={f.actionRequired ?? ""} onChange={(e) => set("actionRequired", e.target.value)} /></div></Panel>}
          {T === "infographic" && <Panel title="Infographic"><Area label="Steps (one per line)" rows={5} value={(f.steps ?? []).join("\n")} onChange={(e) => set("steps", e.target.value.split("\n").filter(Boolean))} /><Field className="mt-3" label="Accessible text description" value={f.altText ?? ""} onChange={(e) => set("altText", e.target.value)} /></Panel>}
          {T === "video" && <Panel title="Video"><div className="grid gap-4 sm:grid-cols-2"><MediaInput label="Video" accept="video/mp4,video/webm" value={f.videoUrl ?? ""} onChange={(v) => set("videoUrl", v)} /><Field label="Duration" value={f.duration ?? ""} onChange={(e) => set("duration", e.target.value)} /><Area label="Captions / transcript" className="sm:col-span-2" rows={4} value={f.transcript ?? ""} onChange={(e) => set("transcript", e.target.value)} /></div></Panel>}
          {T === "newsletter" && <Panel title="Newsletter"><Field label="Edition" value={f.edition ?? ""} onChange={(e) => set("edition", e.target.value)} /></Panel>}
          {T === "resource" && <Panel title="Downloadable resource"><div className="grid gap-4 sm:grid-cols-2"><MediaInput label="File" accept="application/pdf,image/*" value={f.fileUrl ?? ""} onChange={(v) => { set("fileUrl", v); set("fileType", /\.(pdf|jpe?g|png|webp|gif)$/i.exec(v)?.[1].toUpperCase() ?? ""); }} /></div></Panel>}
          <Panel title="Body"><RichEditor value={f.body} onChange={(v) => set("body", v)} /></Panel>
          <Panel title="References">
            {(f.references ?? []).map((r: any, i: number) => <div key={i} className="mb-2 grid gap-2 sm:grid-cols-[1.4fr_1fr_80px_auto]"><input className="input" placeholder="Title" value={r.title} onChange={(e) => set("references", f.references.map((x: any, k: number) => (k === i ? { ...x, title: e.target.value } : x)))} /><input className="input" placeholder="Source" value={r.source} onChange={(e) => set("references", f.references.map((x: any, k: number) => (k === i ? { ...x, source: e.target.value } : x)))} /><input className="input" type="number" placeholder="Year" value={r.year ?? ""} onChange={(e) => set("references", f.references.map((x: any, k: number) => (k === i ? { ...x, year: e.target.value ? +e.target.value : undefined } : x)))} /><button aria-label="Remove" onClick={() => set("references", f.references.filter((_: any, k: number) => k !== i))}><Trash2 size={16} className="text-ink-3" /></button></div>)}
            <button className="flex items-center gap-1 text-xs font-semibold text-primary" onClick={() => set("references", [...(f.references ?? []), { authors: "", title: "", source: "" }])}><Plus size={13} />Add reference</button>
          </Panel>
        </div>
        <div className="order-first flex flex-col gap-6">
          <Panel title="What to do next">
            <ol className="mb-4 flex flex-wrap gap-2 text-sm font-bold">{["Write", "Pharmacist review", "Approved", "Published"].map((label, i) => { const now = ({ "in-review": 1, approved: 2, scheduled: 2, published: 3 } as Record<string, number>)[initial.status] ?? 0; return <li key={label} aria-current={i === now ? "step" : undefined} className={`rounded-full px-4 py-2 ${i === now ? "bg-[#f5b931] text-[#04201a]" : i < now ? "bg-primary text-white" : "bg-surface-2 text-ink-3"}`}>{i + 1}. {label}</li>; })}</ol>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" loading={busy} onClick={save}>{isNew ? "Save draft" : "Save changes"}</Button>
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
          </div>
        <div>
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
