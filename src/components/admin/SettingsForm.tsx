"use client";
import { useState } from "react";
import { api, useFetch } from "@/lib/client";
import { Field, Area } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Panel, Loading, Err, PageHead } from "./kit";
import { useToast } from "@/components/motion/Providers";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function SettingsForm() {
  const { data, error } = useFetch<any>("/api/admin/settings");
  if (error) return <Err msg={error} />;
  if (!data) return <Loading />;
  return <Inner init={data} />;
}
function Inner({ init }: { init: any }) {
  const toast = useToast(); const [s, setS] = useState(init); const [busy, setBusy] = useState(false);
  const set = (k: string, v: unknown) => setS({ ...s, [k]: v });
  return (
    <>
      <PageHead title="System settings" sub="Operational text, reference format and public disclaimers." />
      <form className="grid gap-6 lg:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/admin/settings", { method: "PUT", body: s }); toast("Settings saved"); } catch (x) { toast((x as Error).message, "error"); } setBusy(false); }}>
        <Panel title="Enquiries"><Field label="Reference format" value={s.referenceFormat} onChange={(e) => set("referenceFormat", e.target.value)} hint="Tokens: {YYYY} and {SEQ5} (zero-padded sequence). Example: FMC-DIU-2026-00124" />
          <label className="mt-4 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={s.allowGuestEnquiries} onChange={(e) => set("allowGuestEnquiries", e.target.checked)} />Allow guest enquiries (no account)</label>
          <Area label="Service hours" className="mt-4" rows={3} value={s.serviceHours} onChange={(e) => set("serviceHours", e.target.value)} /><Area label="Response guidance" className="mt-4" rows={3} value={s.responseGuidance} onChange={(e) => set("responseGuidance", e.target.value)} /></Panel>
        <Panel title="Safety text"><Area label="Escalation text (shown on the enquiry form)" rows={4} value={s.escalationText} onChange={(e) => set("escalationText", e.target.value)} /><Area label="Public disclaimer" className="mt-4" rows={4} value={s.disclaimer} onChange={(e) => set("disclaimer", e.target.value)} /></Panel>
        <Panel title="Contact"><div className="grid gap-4"><Field label="Contact email" type="email" value={s.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} /><Field label="Phone" value={s.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} /><Area label="Address" rows={2} value={s.address} onChange={(e) => set("address", e.target.value)} /><Field label="Email sender name" value={s.senderName} onChange={(e) => set("senderName", e.target.value)} /></div></Panel>
        <div className="lg:col-span-2"><Button loading={busy}>Save settings</Button></div>
      </form>
    </>
  );
}
