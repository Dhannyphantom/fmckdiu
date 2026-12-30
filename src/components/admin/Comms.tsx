"use client";
import { useState } from "react";
import { api, useFetch } from "@/lib/client";
import { Tabs } from "@/components/ui/Tabs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Field, Area } from "@/components/ui/Field";
import { Panel, Table, Loading, PageHead } from "./kit";
import { fmtDate } from "@/lib/format";
import { useToast } from "@/components/motion/Providers";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function CommsAdmin() {
  const [tab, setTab] = useState("subs"); const toast = useToast();
  const subs = useFetch<any[]>(tab === "subs" ? "/api/admin/subscribers" : null), logs = useFetch<any[]>(tab === "logs" ? "/api/admin/delivery-logs" : null);
  return (
    <>
      <PageHead title="Communications" sub="Templates must never carry clinical detail in subjects or previews." />
      <Tabs items={[{ value: "subs", label: "Newsletter subscribers" }, { value: "logs", label: "Delivery logs" }]} value={tab} onChange={setTab} className="mb-5" />
      {tab === "subs" && <Panel>{subs.loading ? <Loading /> : <Table head={["Email", "Status", "Consent", "Subscribed"]} empty={subs.data?.length ? undefined : "No subscribers yet."}>{(subs.data ?? []).map((s) => <tr key={s._id}><td>{s.email}</td><td><StatusBadge status={s.status === "active" ? "active" : "deactivated"} label={s.status} /></td><td>{s.consent ? "Yes" : "No"}</td><td className="text-xs">{fmtDate(s.createdAt)}</td></tr>)}</Table>}</Panel>}
      {tab === "logs" && <Panel>{logs.loading ? <Loading /> : <Table head={["Sent", "To", "Type", "Subject", "Status"]} empty="No emails yet.">{(logs.data ?? []).map((l) => <tr key={l._id}><td className="text-xs">{fmtDate(l.sentAt, true)}</td><td>{l.to}</td><td>{l.type}</td><td>{l.subject}</td><td><StatusBadge status={l.status} />{l.error && <span className="block text-xs text-bad">{l.error}</span>}</td></tr>)}</Table>}<p className="mt-3 text-xs text-ink-3">Status “logged” means no email provider is configured (set RESEND_API_KEY).</p></Panel>}
    </>
  );
}
