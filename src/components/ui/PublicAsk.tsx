"use client";
import { useState } from "react";
import { PharmaScene } from "@/components/motion/Pharma";
import { RxForm } from "./RxForm";
import { Button } from "./Button";
import { Field, Area } from "./Field";
import { api } from "@/lib/client";
import { PURPOSES, ENQUIRY_TYPES } from "@/lib/constants";
import { useToast } from "@/components/motion/Providers";
import { TLink } from "@/components/motion/TLink";

export function PublicAsk({ name, email }: { name: string; email: string }) {
  const [f, setF] = useState({ question: "", medicine: "", name, email, privacy: false });
  const [key] = useState(() => crypto.randomUUID());
  const [ref, setRef] = useState(""); const [busy, setBusy] = useState(false);
  const toast = useToast();
  const set = (k: string, v: string | boolean) => setF((x) => ({ ...x, [k]: v }));
  const ready = f.question.trim().length >= 15 && f.name.trim().length > 1 && /^\S+@\S+\.\S+$/.test(f.email) && f.privacy;
  async function send() {
    setBusy(true);
    try {
      const r = await api<{ reference: string }>("/api/enquiries", { body: {
        idempotencyKey: key, requester: { name: f.name, email: f.email, category: "General public" },
        purposes: [PURPOSES[PURPOSES.length - 1]], types: [ENQUIRY_TYPES[ENQUIRY_TYPES.length - 1]],
        drugs: [{ name: f.medicine.trim() || "Not specified" }], question: f.question, urgency: "routine",
        consent: { privacy: true, accuracy: true, notifications: true },
      } });
      setRef(r.reference);
    } catch (e) { toast((e as Error).message, "error"); }
    setBusy(false);
  }
  if (ref) return <div className="card p-8 text-center" role="status"><div className="mb-5 rounded-3xl bg-[#04201a] p-4"><PharmaScene /></div><h2 className="font-display text-3xl font-extrabold">We have your question</h2><p className="mt-3">Your reference is <b>{ref}</b>. Keep it to check for your answer.</p><TLink href={`/track-request?ref=${encodeURIComponent(ref)}`} className="mt-4 inline-block font-semibold text-primary underline">Track my question</TLink></div>;
  return (
    <RxForm title="Ask a pharmacist"><div className="flex flex-col gap-4">
      <Area label="What would you like to know?" required minLength={15} rows={4} value={f.question} onChange={(e) => set("question", e.target.value)} hint="A sentence or two is enough. Mention age, pregnancy or other illnesses if they matter." />
      <Field label="Medicine name (if you know it)" value={f.medicine} onChange={(e) => set("medicine", e.target.value)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" required value={f.name} onChange={(e) => set("name", e.target.value)} />
        <Field label="Email for the answer" type="email" required value={f.email} onChange={(e) => set("email", e.target.value)} />
      </div>
      <label className="flex gap-2 text-sm"><input type="checkbox" required checked={f.privacy} onChange={(e) => set("privacy", e.target.checked)} /><span>My details are correct and the DIU may use them to answer me (<TLink href="/privacy" className="underline">privacy</TLink>).</span></label>
      <Button onClick={send} disabled={!ready || busy}>{busy ? "Sending…" : "Send my question"}</Button>
    </div></RxForm>
  );
}
