"use client";
import { useState } from "react";
import { api } from "@/lib/client";
import { Field } from "@/components/ui/Field";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/motion/Providers";

export function MediaInput({ label, accept, value, onChange }: { label: string; accept: string; value: string; onChange: (v: string) => void }) {
  const [mode, setMode] = useState<"link" | "upload">("link"); const [busy, setBusy] = useState(false);
  const toast = useToast();
  async function send(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      const r = await api<{ upload: string; url: string }>("/api/admin/upload", { body: { type: file.type, size: file.size } });
      const put = await fetch(r.upload, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!put.ok) throw new Error("Upload failed. Check the bucket settings.");
      onChange(r.url); toast("Uploaded");
    } catch (e) { toast((e as Error).message, "error"); }
    setBusy(false);
  }
  return (
    <div className="flex flex-col gap-2 sm:col-span-2">
      <div className="flex items-center justify-between gap-2"><span className="label">{label}</span><Tabs items={[{ value: "link", label: "Link" }, { value: "upload", label: "Upload" }]} value={mode} onChange={setMode} /></div>
      {mode === "link" ? <Field label={`${label} link`} value={value} onChange={(e) => onChange(e.target.value)} /> : <input type="file" className="input py-3" accept={accept} disabled={busy} aria-label={label} onChange={(e) => send(e.target.files?.[0])} />}
      {busy && <p role="status" className="text-sm">Uploading…</p>}
      {value && <a href={value} target="_blank" rel="noreferrer" className="truncate text-sm text-primary underline">{value}</a>}
    </div>
  );
}
