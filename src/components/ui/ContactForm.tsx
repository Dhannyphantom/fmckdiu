"use client";
import { useState } from "react";
import { RxForm } from "./RxForm";
import { Button } from "./Button";
import { Field, Area, Select } from "./Field";
import { api } from "@/lib/client";
import { useToast } from "@/components/motion/Providers";
export function ContactForm() {
  const toast = useToast(); const [f, setF] = useState({ name: "", email: "", kind: "general", message: "" }); const [busy, setBusy] = useState(false);
  return (
    <RxForm title="Write to the unit"><form className="grid gap-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/contact", { body: f }); toast("Message sent. Thank you!"); setF({ ...f, message: "" }); } catch (x) { toast((x as Error).message, "error"); } setBusy(false); }}>
      <Field label="Name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /><Field label="Email" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      <Select label="Topic" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })} options={[{ value: "general", label: "General question" }, { value: "feedback", label: "Feedback about the service" }, { value: "appeal", label: "Appeal a moderation decision" }]} />
      <Area label="Message" required rows={5} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} hint="For medicine questions, please use Ask the DIU. Do not include patient details." /><Button loading={busy}>Send message</Button>
    </form></RxForm>
  );
}
