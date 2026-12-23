"use client";
import { useState } from "react";
import { api, useFetch } from "@/lib/client";
import { Tabs } from "@/components/ui/Tabs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Area } from "@/components/ui/Field";
import { Panel, Table, Loading, Err, PageHead } from "./kit";
import { fmtDate } from "@/lib/format";
import { useToast } from "@/components/motion/Providers";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function CommunityAdmin() {
  const [tab, setTab] = useState("reports"); const toast = useToast();
  const reports = useFetch<any[]>("/api/admin/reports"); const log = useFetch<any[]>(tab === "log" ? "/api/admin/moderation" : null);
  const [sel, setSel] = useState<any>(null); const [action, setAction] = useState("hide"); const [reason, setReason] = useState("");
  const open = (reports.data ?? []).filter((r) => r.status === "open");
  return (
    <>
      <PageHead title="Community moderation" sub="Decisions never edit user text. Every action needs a reason and is logged." />
      <Tabs items={[{ value: "reports", label: "Reports", count: open.length }, { value: "history", label: "Resolved" }, { value: "log", label: "Moderation log" }]} value={tab} onChange={setTab} className="mb-5" />
      {reports.error && <Err msg={reports.error} />}
      {tab === "reports" && <Panel>{reports.loading ? <Loading /> : <Table head={["Reported content", "Reason", "Author", "Reporter", "Reported", ""]} empty={open.length ? undefined : "No open reports. 🎉"}>{open.map((r) => <tr key={r._id}><td className="max-w-sm"><p className="line-clamp-2">{r.content}</p><StatusBadge status={r.contentStatus === "hidden" ? "suspended" : "active"} label={r.contentStatus ?? "n/a"} /></td><td className="capitalize">{r.reason.replace("-", " ")}<span className="block text-xs text-ink-3">{r.details}</span></td><td>{r.authorName}</td><td>{r.reporter}</td><td className="text-xs">{fmtDate(r.createdAt)}</td><td><Button size="sm" variant="soft" onClick={() => { setSel(r); setReason(""); }}>Review</Button></td></tr>)}</Table>}</Panel>}
      {tab === "history" && <Panel><Table head={["Content", "Reason", "Resolution", "By", "When"]} empty="Nothing resolved yet.">{(reports.data ?? []).filter((r) => r.status !== "open").map((r) => <tr key={r._id}><td className="max-w-sm"><p className="line-clamp-2">{r.content}</p></td><td className="capitalize">{r.reason.replace("-", " ")}</td><td><StatusBadge status={r.status} label={`${r.resolution}`} /><span className="block text-xs text-ink-3">{r.resolutionReason}</span></td><td>{r.resolvedBy}</td><td className="text-xs">{fmtDate(r.resolvedAt)}</td></tr>)}</Table></Panel>}
      {tab === "log" && <Panel>{log.loading ? <Loading /> : <Table head={["When", "Moderator", "Action", "Target", "Reason"]} empty="No moderation actions yet.">{(log.data ?? []).map((l) => <tr key={l._id}><td className="text-xs">{fmtDate(l.timestamp, true)}</td><td>{l.moderator}</td><td className="font-bold">{l.action}</td><td>{l.targetType}</td><td>{l.reason}</td></tr>)}</Table>}</Panel>}
      <Modal open={!!sel} onClose={() => setSel(null)} title="Review report">
        {sel && <><p className="rounded-xl bg-surface-2 p-3 text-sm">{sel.content}</p>
          <label className="label mt-4" htmlFor="act">Action</label><select id="act" className="input" value={action} onChange={(e) => setAction(e.target.value)}>{[["dismiss", "Dismiss report"], ["hide", "Hide content"], ["restore", "Restore content"], ["remove", "Remove content"], ["lock", "Lock discussion"], ["warn", "Warn author"], ["suspend", "Suspend author account"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <Area label="Reason (logged; sent to the author for warn/hide/remove/suspend)" className="mt-3" value={reason} onChange={(e) => setReason(e.target.value)} />
          <Button className="mt-3" disabled={reason.trim().length < 3} onClick={async () => { try { await api(`/api/admin/reports/${sel._id}`, { body: { action, reason } }); toast("Decision recorded"); setSel(null); reports.reload(); } catch (x) { toast((x as Error).message, "error"); } }}>Confirm decision</Button></>}
      </Modal>
    </>
  );
}
