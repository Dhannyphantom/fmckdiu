"use client";
import { useState } from "react";
import { RxForm } from "./RxForm";
import { Button } from "./Button";
import { Field } from "./Field";
import { api } from "@/lib/client";
import { EnquiryView, type EnqView } from "./EnquiryView";

export function TrackForm({ initialRef }: { initialRef: string }) {
  const [ref, setRef] = useState(initialRef); const [email, setEmail] = useState("");
  const [data, setData] = useState<EnqView | null>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function load() { setBusy(true); setErr(""); try { setData(await api<EnqView>(`/api/enquiries/${encodeURIComponent(ref.trim())}?email=${encodeURIComponent(email.trim())}&ref=${encodeURIComponent(ref.trim())}`)); } catch (e) { setData(null); setErr((e as Error).message); } setBusy(false); }
  return (
    <div className="mx-auto max-w-3xl">
      <RxForm title="Find your enquiry"><form onSubmit={(e) => { e.preventDefault(); load(); }} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field label="Reference number" required placeholder="FMC-DIU-2026-00124" value={ref} onChange={(e) => setRef(e.target.value)} />
        <Field label="Email used" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button loading={busy}>Track</Button>
      </form></RxForm>
      {err && <p role="alert" className="mt-4 rounded-xl bg-[var(--bad-tint)] p-3 text-sm font-semibold text-bad">{err}</p>}
      {data && <div className="mt-6"><EnquiryView e={data} email={email} onChange={load} /></div>}
    </div>
  );
}
