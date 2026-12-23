"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { useFetch } from "@/lib/client";
import { LineChart, BarList, Donut } from "@/components/ui/Charts";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Panel, Stat, Loading, Err } from "./kit";

type A = { sampleCount: number; includeSample: boolean; cards: Record<string, number>; trend: { label: string; value: number }[]; byType: L; byCategory: L; byPurpose: L; byUrgency: L; response: { firstActionMedianH: number | null; fullMedianH: number | null; fullAvgH: number | null; delivered: number }; overdue: number; reopened: number; workload: L; aging: L; closureRate: number; publications: { total: number; published: number; awaitingReview: number; scheduled: number; drafts: number; views: number; top: L }; feedback: { count: number; avg: number | null } };
type L = { label: string; value: number }[];
const hrs = (h: number | null) => (h == null ? "—" : h < 48 ? `${h.toFixed(1)} h` : `${(h / 24).toFixed(1)} d`);

export function Analytics({ full }: { full?: boolean }) {
  const [gran, setGran] = useState("day"); const [from, setFrom] = useState(""); const [to, setTo] = useState(""); const [sample, setSample] = useState(true);
  const qs = `gran=${gran}${from ? `&from=${from}` : ""}${to ? `&to=${to}` : ""}${sample ? "" : "&sample=0"}`;
  const { data: a, error, loading } = useFetch<A>(`/api/admin/analytics?${qs}`);
  if (error) return <Err msg={error.includes("permission") ? "Your role does not include analytics. Use the sidebar to open your work queues." : error} />;
  if (loading && !a) return <Loading />;
  if (!a) return null;
  const c = a.cards;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-3">
        <Tabs items={[{ value: "day", label: "Daily" }, { value: "week", label: "Weekly" }, { value: "month", label: "Monthly" }]} value={gran} onChange={setGran} />
        <label className="text-xs font-semibold">From<input type="date" className="input mt-1 py-1.5" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="text-xs font-semibold">To<input type="date" className="input mt-1 py-1.5" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        {a.sampleCount > 0 && <label className="flex items-center gap-2 pb-2 text-xs font-semibold"><input type="checkbox" checked={sample} onChange={(e) => setSample(e.target.checked)} />Include {a.sampleCount} sample records</label>}
        {full && <a href={`/api/admin/analytics?${qs}&format=csv`} className="ml-auto"><Button variant="ghost" size="sm"><Download size={14} />Export CSV (aggregated)</Button></a>}
      </div>
      {a.sampleCount > 0 && a.includeSample && <p className="rounded-xl bg-[var(--warn-tint)] p-3 text-xs font-semibold text-warn">These figures include sample records for demonstration. Untick above to see only real activity. Sample records are never counted in public statistics.</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {([["Total enquiries", c.total, "primary"], ["Pending triage", c.pendingTriage, "warn"], ["Urgent / flagged", c.urgentFlagged, "bad"], ["Assigned / in progress", c.assigned, "primary"], ["Awaiting requester", c.awaiting, "warn"], ["Under review", c.underReview, "teal"], ["Responded", c.responded, "ok"], ["Closed", c.closed, "ok"]] as const).map(([l, v, t], i) => <Stat key={l} label={l} value={v} tone={t} i={i} />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Enquiry trend"><LineChart data={a.trend} /></Panel>
        <Panel title="Response performance"><dl className="grid grid-cols-2 gap-4 text-sm">{[["Median to first action", hrs(a.response.firstActionMedianH)], ["Median to delivered response", hrs(a.response.fullMedianH)], ["Average to delivered", hrs(a.response.fullAvgH)], ["Overdue cases", a.overdue], ["Reopened", a.reopened], ["Closure rate", `${a.closureRate}%`]].map(([k, v]) => <div key={k as string}><dt className="text-xs text-ink-3">{k}</dt><dd className="font-display text-2xl font-extrabold">{v}</dd></div>)}</dl><p className="mt-3 text-[11px] text-ink-3">Medians are shown alongside averages because averages hide delays. Targets should be set by the unit.</p></Panel>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="By urgency"><Donut data={a.byUrgency} /></Panel>
        <Panel title="By requester category"><BarList data={a.byCategory} color="var(--teal)" /></Panel>
        <Panel title="Queue age (open cases)"><BarList data={a.aging} color="var(--warn)" /></Panel>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="By enquiry type"><BarList data={a.byType} /></Panel>
        <Panel title="By purpose"><BarList data={a.byPurpose} color="var(--teal)" /></Panel>
        <Panel title="Team workload (open)"><BarList data={a.workload} /></Panel>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Publications"><dl className="grid grid-cols-2 gap-3 text-sm">{[["Published", a.publications.published], ["Drafts", a.publications.drafts], ["Awaiting review", a.publications.awaitingReview], ["Scheduled", a.publications.scheduled], ["Total views", a.publications.views]].map(([k, v]) => <div key={k as string}><dt className="text-xs text-ink-3">{k}</dt><dd className="font-display text-xl font-extrabold">{v}</dd></div>)}</dl></Panel>
        <Panel title="Top content by views"><BarList data={a.publications.top} /></Panel>
        <Panel title="Requester feedback"><p className="font-display text-4xl font-extrabold">{a.feedback.avg ? a.feedback.avg.toFixed(1) : "—"}<span className="text-base text-ink-3"> / 5</span></p><p className="text-sm text-ink-2">{a.feedback.count} rating{a.feedback.count === 1 ? "" : "s"}. Read alongside response volume.</p></Panel>
      </div>
    </div>
  );
}
