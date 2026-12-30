"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Flag, AlarmClock } from "lucide-react";
import { useFetch } from "@/lib/client";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TLink } from "@/components/motion/TLink";
import { Panel, Table, Loading, Err } from "./kit";
import { fmtDate } from "@/lib/format";
import { STATUSES, URGENCY, REQUESTER_CATEGORIES } from "@/lib/constants";

type R = { id: string; reference: string; status: string; urgency: string; drug: string; question: string; requester: string; category: string; createdAt: string; flagged: boolean; isSample: boolean; assigned: string[]; overdue: boolean };
const VIEWS: Record<string, { title: string; f: (r: R) => boolean }> = {
  all: { title: "All enquiries", f: () => true }, new: { title: "New / pending triage", f: (r) => ["Submitted", "Pending review"].includes(r.status) },
  urgent: { title: "Urgent & flagged", f: (r) => r.flagged || ["urgent", "emergency"].includes(r.urgency) }, mine: { title: "Assigned to me", f: () => true },
  awaiting: { title: "Awaiting requester", f: (r) => r.status === "Awaiting requester" }, review: { title: "Under review", f: (r) => r.status === "Under review" },
  research: { title: "Research workspace", f: (r) => ["Assigned", "In research", "Draft response", "Reopened"].includes(r.status) }, done: { title: "Responded / closed", f: (r) => ["Responded", "Closed", "Declined/referred"].includes(r.status) },
};

export function EnquiryList() {
  const sp = useSearchParams(); const view = sp.get("view") ?? "all";
  const [q, setQ] = useState(sp.get("q") ?? ""); const [status, setStatus] = useState(""); const [urg, setUrg] = useState(""); const [cat, setCat] = useState("");
  const { data, error, loading } = useFetch<R[]>(`/api/admin/enquiries${view === "mine" ? "?mine=1" : ""}`);
  const rows = useMemo(() => (data ?? []).filter(VIEWS[view]?.f ?? (() => true)).filter((r) => (!status || r.status === status) && (!urg || r.urgency === urg) && (!cat || r.category === cat) && (!q || `${r.reference} ${r.drug} ${r.question} ${r.requester}`.toLowerCase().includes(q.toLowerCase()))), [data, view, status, urg, cat, q]);
  return (
    <Panel title={`${VIEWS[view]?.title ?? "Enquiries"} (${rows.length})`}>
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="input max-w-xs py-2" placeholder="Search reference, drug, requester" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        {[["Status", status, setStatus, STATUSES as readonly string[]], ["Urgency", urg, setUrg, URGENCY.map((u) => u.value) as string[]], ["Category", cat, setCat, REQUESTER_CATEGORIES as readonly string[]]].map(([l, v, set, opts]) => (
          <select key={l as string} aria-label={l as string} className="filter input w-auto py-2" value={v as string} onChange={(e) => (set as (x: string) => void)(e.target.value)}><option value="">{l as string}: any</option>{(opts as string[]).map((o) => <option key={o}>{o}</option>)}</select>))}
      </div>
      {error ? <Err msg={error} /> : loading ? <Loading /> : (
        <Table head={["Reference", "Drug / question", "Requester", "Urgency", "Status", "Assigned", "Received"]} empty={rows.length ? undefined : "No enquiries in this view."}>
          <AnimatePresence initial={false}>{rows.map((r) => (
            <motion.tr key={r.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="hover:bg-surface-2">
              <td className="whitespace-nowrap"><TLink href={`/admin/enquiries/${r.id}`} className="font-bold text-primary">{r.reference}</TLink>{r.isSample && <span className="ml-1.5 rounded bg-surface-2 px-1.5 py-0.5 text-[10px] font-bold text-ink-3">sample</span>}</td>
              <td className="max-w-xs"><b>{r.drug}</b><span className="block truncate text-ink-3">{r.question}</span></td>
              <td>{r.requester}<span className="block text-xs text-ink-3">{r.category}</span></td>
              <td><span className="flex items-center gap-1.5"><StatusBadge status={r.urgency} />{r.flagged && <Flag size={14} className="text-bad" aria-label="Flagged" />}</span></td>
              <td><StatusBadge status={r.status} />{r.overdue && <span className="mt-1 flex items-center gap-1 text-xs font-bold text-bad"><AlarmClock size={12} />Overdue</span>}</td>
              <td className="text-xs">{r.assigned.join(", ") || "—"}</td><td className="whitespace-nowrap text-xs">{fmtDate(r.createdAt)}</td>
            </motion.tr>))}</AnimatePresence>
        </Table>)}
    </Panel>
  );
}
