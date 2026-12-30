"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { useFetch } from "@/lib/client";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { TLink } from "@/components/motion/TLink";
import { Panel, Table, Loading, Err, PageHead } from "./kit";
import { fmtDate } from "@/lib/format";
import { CONTENT_STATUSES, PUBLICATION_TYPES } from "@/lib/constants";

type P = { _id: string; title: string; type: string; status: string; category: string; author: string; updatedAt: string; views: number; version: number; isSample?: boolean };
function Inner() {
  const sp = useSearchParams(); const [q, setQ] = useState("");
  const status = sp.get("status") ?? "", type = sp.get("type") ?? "";
  const { data, error, loading } = useFetch<P[]>(`/api/admin/publications?${status ? `status=${status}&` : ""}${type ? `type=${type}` : ""}`);
  const rows = (data ?? []).filter((p) => !q || `${p.title} ${p.category}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHead title="Publications" sub={`${status ? `Status: ${status}. ` : ""}${type ? `Type: ${type}.` : "Articles, bulletins, newsletters, videos, infographics and resources."}`} actions={<Button href="/admin/content/new"><Plus size={15} />Create publication</Button>} />
      <Panel>
        <div className="mb-4 flex flex-wrap gap-2"><input className="input max-w-xs py-2" placeholder="Search title or category" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
          <TLinkSelect label="Status" param="status" value={status} opts={CONTENT_STATUSES as readonly string[]} /><TLinkSelect label="Type" param="type" value={type} opts={PUBLICATION_TYPES.map((t) => t.value)} /></div>
        {error ? <Err msg={error} /> : loading ? <Loading /> : (
          <Table head={["Title", "Type", "Status", "Author", "Version", "Views", "Updated"]} empty={rows.length ? undefined : "Nothing here yet."}>
            {rows.map((p) => <tr key={p._id} className="hover:bg-surface-2"><td className="max-w-sm"><TLink href={`/admin/content/${p._id}`} className="font-bold text-primary">{p.title}</TLink>{p.isSample && <span className="ml-1.5 rounded bg-surface-2 px-1.5 py-0.5 text-[10px] font-bold text-ink-3">sample</span>}<span className="block text-xs text-ink-3">{p.category}</span></td><td className="capitalize">{p.type}</td><td><StatusBadge status={p.status} /></td><td>{p.author}</td><td>v{p.version}</td><td>{p.views}</td><td className="whitespace-nowrap text-xs">{fmtDate(p.updatedAt)}</td></tr>)}
          </Table>)}
      </Panel>
    </>
  );
}
function TLinkSelect({ label, param, value, opts }: { label: string; param: string; value: string; opts: readonly string[] }) {
  const sp = useSearchParams();
  return <select aria-label={label} className="filter input w-auto py-2" value={value} onChange={(e) => { const n = new URLSearchParams(sp.toString()); if (e.target.value) n.set(param, e.target.value); else n.delete(param); window.location.href = `/admin/content${n.size ? `?${n}` : ""}`; }}><option value="">{label}: any</option>{opts.map((o) => <option key={o}>{o}</option>)}</select>;
}
export const ContentList = () => <Suspense><Inner /></Suspense>;
