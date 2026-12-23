"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Flag, Send, StickyNote, Eye, Plus, Trash2, CheckCircle2, RotateCcw, UserPlus, History } from "lucide-react";
import { api, useFetch } from "@/lib/client";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Area, Field } from "@/components/ui/Field";
import { Panel, Loading, Err } from "./kit";
import { TRANSITIONS, type Status } from "@/lib/constants";
import { fmtDate } from "@/lib/format";
import { useToast } from "@/components/motion/Providers";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Ref = { authors: string; title: string; source: string; year?: number; url?: string };
type Resp = any;

export function EnquiryDetail({ id }: { id: string }) {
  const toast = useToast();
  const { data: d, error, loading, reload } = useFetch<any>(`/api/admin/enquiries/${id}`);
  const [modal, setModal] = useState<null | { kind: string; to?: Status }>(null);
  const [text, setText] = useState(""); const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(""); const [clar, setClar] = useState("");
  const [assignees, setAssignees] = useState<string[]>([]); const [due, setDue] = useState("");
  const [preview, setPreview] = useState(false);
  if (error) return <Err msg={error} />;
  if (loading && !d) return <Loading />;
  if (!d) return null;
  const e = d.enquiry, can = d.can; const resp: Resp | undefined = d.responses[d.responses.length - 1];
  const mine = resp && resp.preparedBy === d.me;
  async function act(action: string, body: object = {}, ok = "Done") {
    setBusy(true);
    try { await api(`/api/admin/enquiries/${id}/${action}`, { body }); toast(ok); setModal(null); setText(""); await reload(); } catch (x) { toast((x as Error).message, "error"); }
    setBusy(false);
  }
  async function ract(rid: string, action: string, body: object = {}, ok = "Done") {
    setBusy(true);
    try { await api(`/api/admin/responses/${rid}/${action}`, { body }); toast(ok); setModal(null); setText(""); await reload(); } catch (x) { toast((x as Error).message, "error"); }
    setBusy(false);
  }
  const next: Status[] = (TRANSITIONS[e.status as Status] ?? []).filter((s) => !["Approved", "Responded", "Under review"].includes(s) && (can.triage || (can.research && ["In research", "Draft response"].includes(s))));
  const needsReason = (s: Status) => s === "Declined/referred" || s === "Reopened";
  const P = e.patient;

  return (
    <div className="flex flex-col gap-6">
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div><p className="text-xs font-bold text-ink-3">Enquiry</p><h1 className="font-display text-3xl font-extrabold">{e.reference}</h1><p className="text-sm text-ink-2">{e.drug} · received {fmtDate(e.createdAt, true)}{e.isSample && " · sample record"}</p></div>
        <div className="flex flex-wrap items-center gap-2"><StatusBadge status={e.urgency} /><StatusBadge status={e.status} />{e.flagged && <span className="flex items-center gap-1 text-xs font-bold text-bad"><Flag size={14} />Flagged: {e.flagReason}</span>}
          {can.triage && <Button size="sm" variant="ghost" onClick={() => setModal({ kind: e.flagged ? "unflag" : "flag" })}><Flag size={14} />{e.flagged ? "Clear flag" : "Flag urgent"}</Button>}</div>
      </div>
      {e.urgency === "emergency" && <p role="alert" className="rounded-2xl border-2 border-bad bg-[var(--bad-tint)] p-4 text-sm font-semibold text-bad">Requester selected &quot;immediate concern&quot;. Confirm they have been directed to hospital clinical pathways before continuing in the queue.</p>}

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <div className="flex min-w-0 flex-col gap-6">
          <Panel title="Submitted enquiry">
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">{[["Requester", `${e.requester.name} (${e.requester.category})`], ["Email", e.requester.email], ["Institution", [e.requester.institution, e.requester.department].filter(Boolean).join(", ") || "—"], ["Notify by", e.notifyBy], ["Purpose", e.purposes?.join(", ")], ["Enquiry type", e.types?.join(", ")], ["Medicines", e.drugs?.map((x: any) => [x.name, x.strength, x.form].filter(Boolean).join(" ")).join("; ") || e.drug], ["Deadline", e.deadline || "—"]].map(([k, v]) => <div key={k}><dt className="text-xs font-bold text-ink-3">{k}</dt><dd>{v}</dd></div>)}</dl>
            <div className="mt-4 rounded-xl bg-primary-tint p-4"><p className="text-xs font-bold text-primary">Question</p><p className="mt-1 whitespace-pre-wrap text-sm">{e.question}</p></div>
            {e.background && <p className="mt-3 whitespace-pre-wrap text-sm text-ink-2"><b>Background: </b>{e.background}</p>}
            {P && <div className="mt-4 grid gap-2 rounded-xl border p-4 text-sm sm:grid-cols-3">{Object.entries({ Age: P.age, Sex: P.sex, "Weight (kg)": P.weight, Pregnancy: P.pregnancy, Diagnosis: P.diagnosis, Medicines: P.medicines, Allergies: P.allergies, Labs: P.labs, "Renal/hepatic": P.organ }).filter(([, v]) => v).map(([k, v]) => <div key={k}><b className="text-xs text-ink-3">{k}</b><p>{v as string}</p></div>)}</div>}
          </Panel>

          <Panel title="Requester messages">
            <ul className="flex flex-col gap-2.5">{(e.messages ?? []).map((m: any) => <li key={m.id} className={`max-w-[88%] rounded-2xl p-3 text-sm ${m.from === "diu" ? "self-end bg-primary-tint" : "self-start bg-surface-2"}`}><b className="text-xs">{m.from === "diu" ? m.by ?? "DIU" : "Requester"} · {fmtDate(m.at, true)}</b><p className="mt-0.5 whitespace-pre-wrap">{m.text}</p></li>)}{!(e.messages ?? []).length && <li className="text-sm text-ink-3">No messages yet.</li>}</ul>
            {can.triage && <div className="mt-4"><Area label="Request clarification (visible to requester)" rows={2} value={clar} onChange={(x) => setClar(x.target.value)} /><Button size="sm" className="mt-2" disabled={clar.trim().length < 5} loading={busy} onClick={async () => { await act("clarification", { text: clar }, "Clarification sent"); setClar(""); }}><Send size={14} />Send & set Awaiting requester</Button></div>}
          </Panel>

          <Panel title="Internal notes (staff only)">
            <ul className="mb-3 flex flex-col gap-2">{(e.notes ?? []).map((n: any) => <li key={n.id} className="rounded-xl bg-[var(--warn-tint)] p-3 text-sm"><b className="text-xs">{n.by} · {fmtDate(n.at, true)}</b><p className="whitespace-pre-wrap">{n.text}</p></li>)}</ul>
            <div className="flex gap-2"><input className="input" aria-label="Internal note" placeholder="Add an internal note…" value={note} onChange={(x) => setNote(x.target.value)} /><Button size="sm" disabled={!note.trim()} onClick={async () => { await act("note", { text: note }, "Note added"); setNote(""); }}><StickyNote size={14} />Add</Button></div>
          </Panel>

          <Panel title="Audit timeline" right={<History size={16} className="text-ink-3" />}>
            <ol className="relative ml-2 border-l pl-5">{d.activities.map((a: any, i: number) => <motion.li key={a._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }} className="relative pb-4 text-sm"><span className="absolute -left-[27px] top-1 h-2.5 w-2.5 rounded-full bg-teal ring-4 ring-bg" /><b>{a.action}</b>{a.previous && <span className="text-ink-3"> {a.previous} → {a.next}</span>}{a.note && <span className="text-ink-2"> · {a.note}</span>}<span className="block text-xs text-ink-3">{a.actorName} · {fmtDate(a.timestamp, true)}</span></motion.li>)}</ol>
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Panel title="Workflow">
            <div className="flex flex-wrap gap-2">
              {next.map((s) => <Button key={s} size="sm" variant={s === "Declined/referred" ? "ghost" : "soft"} onClick={() => (needsReason(s) ? setModal({ kind: "status", to: s }) : act("status", { to: s }, `Moved to ${s}`))}>→ {s}</Button>)}
              {can.deliver && ["Responded"].includes(e.status) && <Button size="sm" onClick={() => act("close", {}, "Enquiry closed")}>Close enquiry</Button>}
              {can.triage && ["Closed", "Responded", "Declined/referred"].includes(e.status) && <Button size="sm" variant="ghost" onClick={() => setModal({ kind: "reopen" })}><RotateCcw size={14} />Reopen</Button>}
              {!next.length && !["Responded"].includes(e.status) && <p className="text-sm text-ink-3">No actions available to your role at this stage.</p>}
            </div>
            {can.assign && (
              <div className="mt-5 border-t pt-4"><p className="mb-2 flex items-center gap-2 text-sm font-bold"><UserPlus size={15} />Assign</p>
                <p className="mb-2 text-xs text-ink-3">Currently: {(e.assignedTo ?? []).map((id2: string) => d.staff.find((s: any) => s.id === id2)?.name ?? "Staff").join(", ") || "nobody"}</p>
                <div className="flex flex-wrap gap-1.5">{d.staff.map((s: any) => { const on = assignees.includes(s.id); return <button key={s.id} onClick={() => setAssignees(on ? assignees.filter((x) => x !== s.id) : [...assignees, s.id])} aria-pressed={on} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${on ? "border-primary bg-primary text-white" : "hover:bg-surface-2"}`}>{s.name}</button>; })}</div>
                <div className="mt-3 flex items-end gap-2"><Field label="Due" type="date" value={due} onChange={(x) => setDue(x.target.value)} /><Button size="sm" disabled={!assignees.length} loading={busy} onClick={() => act("assign", { staffIds: assignees, dueAt: due || undefined }, "Assigned")}>Assign</Button></div>
              </div>)}
          </Panel>

          {(can.research || resp) && (
            <Panel title={`Response ${resp ? `v${resp.version}` : ""}`} right={resp && <StatusBadge status={resp.approvalState === "in-review" ? "Under review" : resp.approvalState === "delivered" ? "Responded" : resp.approvalState === "approved" ? "Approved" : "Draft response"} label={resp.approvalState} />}>
              {!resp && can.research && <div><p className="mb-3 text-sm text-ink-2">Start the structured response template once the enquiry is <b>In research</b>.</p><Button size="sm" onClick={() => act("responses", {}, "Draft created")} disabled={!["In research", "Draft response", "Reopened"].includes(e.status)}><Plus size={14} />Start draft</Button></div>}
              {resp && <ResponseEditor key={resp._id + resp.updatedAt} r={resp} editable={mine && ["draft", "revision"].includes(resp.approvalState)} onSaved={reload} onPreview={() => setPreview(true)} />}
              {resp?.reviewComments?.length > 0 && <div className="mt-4 rounded-xl bg-[var(--warn-tint)] p-3 text-sm"><b>Reviewer comments</b>{resp.reviewComments.map((c: any, i: number) => <p key={i}>• {c.text} <span className="text-xs text-ink-3">({c.by})</span></p>)}</div>}
              <div className="mt-4 flex flex-wrap gap-2">
                {mine && ["draft", "revision"].includes(resp?.approvalState) && <Button size="sm" loading={busy} onClick={() => ract(resp._id, "submit-review", {}, "Submitted for review")}>Submit for review</Button>}
                {can.review && resp?.approvalState === "in-review" && (resp.preparedBy !== d.me ? <><Button size="sm" variant="teal" onClick={() => ract(resp._id, "approve", {}, "Approved and locked")}><CheckCircle2 size={14} />Approve</Button><Button size="sm" variant="ghost" onClick={() => setModal({ kind: "reject" })}>Request revision</Button></> : <p className="text-xs text-ink-3">You prepared this version; an independent reviewer must approve it.</p>)}
                {can.deliver && resp?.approvalState === "approved" && <Button size="sm" loading={busy} onClick={() => ract(resp._id, "deliver", {}, "Delivered to requester")}><Send size={14} />Deliver to requester</Button>}
                {resp && <Button size="sm" variant="ghost" onClick={() => setPreview(true)}><Eye size={14} />Requester preview</Button>}
              </div>
              {resp?.locked && <p className="mt-3 text-xs text-ink-3">Approved versions are locked. Reopen the enquiry to create a corrected version.</p>}
            </Panel>)}
        </div>
      </div>

      <Modal open={!!modal && ["status", "reopen", "flag", "unflag", "reject"].includes(modal.kind)} onClose={() => setModal(null)} title={modal?.kind === "reject" ? "Request revision" : modal?.kind === "flag" ? "Flag for urgent review" : modal?.kind === "unflag" ? "Clear flag" : modal?.kind === "reopen" ? "Reopen enquiry" : `Move to ${modal?.to}`}>
        <Area label={modal?.kind === "reject" ? "What needs to change?" : "Reason (recorded in the audit trail)"} value={text} onChange={(x) => setText(x.target.value)} />
        <Button className="mt-3" loading={busy} disabled={text.trim().length < 3 && modal?.kind !== "unflag"} onClick={() => {
          if (modal?.kind === "status") act("status", { to: modal.to, reason: text }, `Moved to ${modal.to}`);
          else if (modal?.kind === "reopen") act("reopen", { reason: text }, "Reopened");
          else if (modal?.kind === "flag") act("flag", { flagged: true, reason: text }, "Flagged");
          else if (modal?.kind === "unflag") act("flag", { flagged: false, reason: text }, "Flag cleared");
          else if (modal?.kind === "reject") ract(resp._id, "reject", { comments: text }, "Returned for revision");
        }}>Confirm</Button>
      </Modal>
      <Modal open={preview} onClose={() => setPreview(false)} title="What the requester will see" wide>
        {resp && <div className="space-y-4 text-sm">{[["Question", resp.questionSummary], ["Background", resp.background], ["Search strategy", resp.searchStrategy], ["Evidence reviewed", resp.evidence], ["Findings", resp.findings], ["DIU response", resp.response], ["Clinical considerations", resp.clinical]].filter(([, v]) => v).map(([k, v]) => <div key={k}><b>{k}</b><p className="whitespace-pre-wrap text-ink-2">{v}</p></div>)}<p className="text-xs text-ink-3">Prepared by {resp.preparedByName} · Reviewer {resp.reviewerName ?? "pending"}. Internal notes and workflow are never shown.</p></div>}
      </Modal>
    </div>
  );
}

function ResponseEditor({ r, editable, onSaved, onPreview }: { r: Resp; editable: boolean; onSaved: () => void; onPreview: () => void }) {
  const toast = useToast(); void onPreview;
  const [f, setF] = useState({ questionSummary: r.questionSummary ?? "", background: r.background ?? "", searchStrategy: r.searchStrategy ?? "", evidence: r.evidence ?? "", findings: r.findings ?? "", response: r.response ?? "", clinical: r.clinical ?? "" });
  const [refs, setRefs] = useState<Ref[]>(r.references ?? []);
  const L: [keyof typeof f, string, number][] = [["questionSummary", "Question", 2], ["background", "Background (identifiers removed)", 2], ["searchStrategy", "Search strategy: databases, terms, date, limitations", 3], ["evidence", "Evidence reviewed", 3], ["findings", "Findings / synthesis", 3], ["response", "DIU response", 4], ["clinical", "Clinical considerations & monitoring", 3]];
  return (
    <div className="flex flex-col gap-3">
      {L.map(([k, l, rows]) => <Area key={k} label={l} rows={rows} disabled={!editable} value={f[k]} onChange={(x) => setF({ ...f, [k]: x.target.value })} />)}
      <div><p className="label">References</p>
        {refs.map((x, i) => (<div key={i} className="mb-2 grid gap-2 sm:grid-cols-[1fr_1fr_80px_auto]"><input className="input" placeholder="Title" disabled={!editable} value={x.title} onChange={(e) => setRefs(refs.map((y, k) => (k === i ? { ...y, title: e.target.value } : y)))} /><input className="input" placeholder="Source / link" disabled={!editable} value={x.source} onChange={(e) => setRefs(refs.map((y, k) => (k === i ? { ...y, source: e.target.value } : y)))} /><input className="input" placeholder="Year" type="number" disabled={!editable} value={x.year ?? ""} onChange={(e) => setRefs(refs.map((y, k) => (k === i ? { ...y, year: e.target.value ? Number(e.target.value) : undefined } : y)))} />{editable && <button aria-label="Remove reference" onClick={() => setRefs(refs.filter((_, k) => k !== i))}><Trash2 size={16} className="text-ink-3" /></button>}</div>))}
        {editable && <button className="flex items-center gap-1 text-xs font-semibold text-primary" onClick={() => setRefs([...refs, { authors: "", title: "", source: "" }])}><Plus size={13} />Add reference</button>}
      </div>
      {editable && <Button size="sm" onClick={async () => { try { await api(`/api/admin/responses/${r._id}`, { method: "PATCH", body: { ...f, references: refs.filter((x) => x.title.trim()) } }); toast("Draft saved"); onSaved(); } catch (x) { toast((x as Error).message, "error"); } }}>Save draft</Button>}
      {!editable && <p className="text-xs text-ink-3">Read-only: only the preparing pharmacist can edit a draft, and approved versions are locked.</p>}
      <AnimatePresence />
    </div>
  );
}
