"use client";
import { useState } from "react";
import { useFetch } from "@/lib/client";
import { Panel, Table, Loading, Err, PageHead } from "./kit";
import { fmtDate } from "@/lib/format";
/* eslint-disable @typescript-eslint/no-explicit-any */
export function AuditLog() {
  const [q, setQ] = useState(""); const { data, error, loading } = useFetch<any[]>(`/api/admin/audit-logs${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  return (<><PageHead title="Audit logs" sub="Append-only record of sensitive reads, approvals, exports and administrative changes. No clinical content is logged." /><Panel><input className="input mb-4 max-w-xs py-2" placeholder="Filter by action, resource or person" aria-label="Filter" value={q} onChange={(e) => setQ(e.target.value)} />{error ? <Err msg={error} /> : loading ? <Loading /> : <Table head={["Time", "Actor", "Action", "Resource", "Details"]} empty={data?.length ? undefined : "No entries."}>{(data ?? []).map((l) => <tr key={l._id}><td className="whitespace-nowrap text-xs">{fmtDate(l.timestamp, true)}</td><td>{l.actor}</td><td className="font-mono text-xs font-bold">{l.action}</td><td className="text-xs">{l.resourceType}{l.resourceId ? ` · ${String(l.resourceId).slice(0, 8)}` : ""}</td><td className="max-w-xs truncate text-xs text-ink-3">{l.metadata && Object.keys(l.metadata).length ? JSON.stringify(l.metadata) : ""}</td></tr>)}</Table>}</Panel></>);
}
