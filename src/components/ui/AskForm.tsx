"use client";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Plus, X } from "lucide-react";
import { Button } from "./Button";
import { Field, Area, Select } from "./Field";
import { api } from "@/lib/client";
import { REQUESTER_CATEGORIES, PURPOSES, ENQUIRY_TYPES, URGENCY } from "@/lib/constants";
import { useToast, useTransitionNav } from "@/components/motion/Providers";
import { TLink } from "@/components/motion/TLink";

type Drug = { name: string; strength: string; form: string };
const empty = {
  requester: { name: "", email: "", phone: "", institution: "", department: "", designation: "", category: "Pharmacist" as string },
  purposes: [] as string[], types: [] as string[], drugs: [{ name: "", strength: "", form: "" }] as Drug[], question: "", background: "",
  patient: { age: "", sex: "", weight: "", pregnancy: "", diagnosis: "", medicines: "", allergies: "", labs: "", organ: "" },
  urgency: "routine", notifyBy: "both", deadline: "", attachmentNotes: "", privacy: false, accuracy: false, notifications: true, ack: false,
};
const STEPS = ["Requester", "Purpose", "Enquiry type", "Drug & question", "Patient context", "Urgency", "Review & submit"];
const PATIENT_PURPOSES = ["Patient treatment / management", "Drug selection", "Dose determination", "ADR assessment", "Interaction", "Safety / monitoring", "Pregnancy / lactation"];

export function AskForm({ defaults, escalation, guidance, signedIn, allowGuest }: { defaults: { name: string; email: string; category: string; institution: string }; escalation: string; guidance: string; signedIn: boolean; allowGuest: boolean }) {
  const toast = useToast(); const go = useTransitionNav();
  const [f, setF] = useState({ ...empty, requester: { ...empty.requester, name: defaults.name, email: defaults.email, institution: defaults.institution, category: defaults.category || "Pharmacist" } });
  const [step, setStep] = useState(0); const [dir, setDir] = useState(1);
  const [err, setErr] = useState<string>(""); const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ reference: string } | null>(null);
  const [key] = useState(() => crypto.randomUUID());
  const showPatient = f.purposes.some((p) => PATIENT_PURPOSES.includes(p));
  const isPro = !["Patient", "Caregiver", "General public"].includes(f.requester.category);

  // resume within the same browser session only (sessionStorage), never stored server-side until submit
  useEffect(() => { try { const d = sessionStorage.getItem("diu-draft"); if (d) setF((x) => ({ ...x, ...JSON.parse(d) })); } catch {} }, []);
  useEffect(() => { try { sessionStorage.setItem("diu-draft", JSON.stringify(f)); } catch {} }, [f]);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const toggle = (k: "purposes" | "types", v: string) => set(k, f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v]);

  function validate(s: number) {
    if (s === 0) { if (f.requester.name.trim().length < 2) return "Please enter your name"; if (!/^\S+@\S+\.\S+$/.test(f.requester.email)) return "Please enter a valid email address"; if (!signedIn && !allowGuest) return "Please sign in to submit an enquiry"; }
    if (s === 1 && !f.purposes.length) return "Choose at least one purpose";
    if (s === 2 && !f.types.length) return "Choose at least one enquiry type";
    if (s === 3) { if (!f.drugs[0].name.trim()) return "Enter at least one medicine"; if (f.question.trim().length < 15) return "Please describe your exact question (at least a sentence)"; }
    if (s === 5 && f.urgency === "emergency" && !f.ack) return "Please confirm you have contacted the hospital emergency pathway";
    if (s === 6 && !(f.privacy && f.accuracy)) return "Please accept the privacy acknowledgement and accuracy confirmation";
    return "";
  }
  function next() {
    const e = validate(step); setErr(e); if (e) return;
    setDir(1); setStep((s) => (s === 3 && !showPatient ? 5 : s + 1));
  }
  function back() { setErr(""); setDir(-1); setStep((s) => (s === 5 && !showPatient ? 3 : s - 1)); }

  async function submit() {
    const e = validate(6); setErr(e); if (e) return;
    setBusy(true);
    try {
      const r = await api<{ reference: string }>("/api/enquiries", { body: {
        idempotencyKey: key, requester: f.requester, purposes: f.purposes, types: f.types, drugs: f.drugs.filter((d) => d.name.trim()), question: f.question, background: f.background,
        patient: showPatient ? f.patient : undefined, urgency: f.urgency, notifyBy: f.notifyBy, deadline: f.deadline, attachmentNotes: f.attachmentNotes,
        consent: { privacy: true, accuracy: true, notifications: f.notifications },
      } });
      sessionStorage.removeItem("diu-draft"); setDone(r);
    } catch (e2) { toast((e2 as Error).message, "error"); }
    setBusy(false);
  }
  const progress = useMemo(() => ((step + 1) / STEPS.length) * 100, [step]);

  if (done) return (
    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="card mx-auto max-w-2xl p-8 text-center sm:p-12">
      <motion.svg width="84" height="84" viewBox="0 0 84 84" className="mx-auto" fill="none"><motion.circle cx="42" cy="42" r="38" stroke="var(--teal)" strokeWidth="5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} /><motion.path d="M26 43l11 11 21-24" stroke="var(--teal)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.7, duration: 0.5 }} /></motion.svg>
      <h2 className="mt-5 font-display text-3xl font-extrabold">Enquiry received</h2>
      <p className="mt-2 text-ink-2">Keep your reference number to track progress.</p>
      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="mx-auto mt-5 w-fit rounded-2xl bg-primary-tint px-6 py-3 font-display text-2xl font-extrabold tracking-wide text-primary">{done.reference}</motion.p>
      <p className="mt-5 text-sm text-ink-2">Submitted {new Date().toLocaleString("en-GB")} · {f.drugs.map((d) => d.name).join(", ")}</p>
      <p className="mx-auto mt-3 max-w-md text-sm text-ink-2">{guidance}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3"><Button href={signedIn ? "/account/enquiries" : `/track-request?ref=${encodeURIComponent(done.reference)}`} arrow>Track this enquiry</Button><Button href="/" variant="ghost">Back home</Button></div>
    </motion.div>
  );

  const chip = (on: boolean) => `cursor-pointer rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-all ${on ? "border-primary bg-primary text-white shadow-md" : "bg-surface hover:border-primary/50"}`;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center gap-1.5 overflow-x-auto pb-1" aria-label="Progress">
        {STEPS.map((s, i) => (i === 4 && !showPatient ? null : <div key={s} className="flex items-center gap-2"><span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${i < step ? "bg-teal text-white" : i === step ? "bg-primary text-white" : "bg-surface-2 text-ink-3"}`}>{i < step ? <Check size={13} /> : i + 1}</span><span className={`hidden whitespace-nowrap text-xs font-semibold md:block ${i === step ? "text-ink" : "text-ink-3"}`}>{s}</span>{i < 6 && <span className="mx-1 h-px w-4 bg-line" />}</div>))}
      </div>
      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-surface-2"><motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-teal" animate={{ width: `${progress}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} /></div>
      <div className="mb-5 flex gap-3 rounded-2xl border border-[var(--bad)]/30 bg-[var(--bad-tint)] p-4 text-[13px] text-bad"><AlertTriangle size={18} className="mt-0.5 shrink-0" /><p><b>Not an emergency channel.</b> {escalation}</p></div>

      <div className="card relative overflow-hidden p-6 sm:p-8">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div key={step} custom={dir} variants={{ e: (d: number) => ({ opacity: 0, x: d * 50 }), c: { opacity: 1, x: 0 }, x: (d: number) => ({ opacity: 0, x: d * -50 }) }} initial="e" animate="c" exit="x" transition={{ duration: 0.3 }}>
            <h2 className="font-display text-2xl font-extrabold">{STEPS[step]}</h2>
            {step === 0 && (<div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" required value={f.requester.name} onChange={(e) => set("requester", { ...f.requester, name: e.target.value })} />
              <Field label="Email" type="email" required value={f.requester.email} onChange={(e) => set("requester", { ...f.requester, email: e.target.value })} hint="Never shown publicly. Used for updates and tracking." />
              <Field label="Phone (optional)" value={f.requester.phone} onChange={(e) => set("requester", { ...f.requester, phone: e.target.value })} />
              <Select label="I am a" className="" value={f.requester.category} onChange={(e) => set("requester", { ...f.requester, category: e.target.value })} options={REQUESTER_CATEGORIES} />
              {isPro && <><Field label="Institution" value={f.requester.institution} onChange={(e) => set("requester", { ...f.requester, institution: e.target.value })} /><Field label="Department" value={f.requester.department} onChange={(e) => set("requester", { ...f.requester, department: e.target.value })} /><Field label="Designation" value={f.requester.designation} onChange={(e) => set("requester", { ...f.requester, designation: e.target.value })} /></>}
              {!signedIn && <p className="text-xs text-ink-3 sm:col-span-2">{allowGuest ? <>Tip: <TLink href="/login" className="font-semibold text-primary underline">sign in</TLink> to keep your enquiry history in one place.</> : "Guest enquiries are disabled. Please sign in."}</p>}
            </div>)}
            {step === 1 && <div className="mt-5"><p className="mb-3 text-sm text-ink-2">Choose all that apply.</p><div className="flex flex-wrap gap-2">{PURPOSES.map((p) => <button key={p} type="button" onClick={() => toggle("purposes", p)} aria-pressed={f.purposes.includes(p)} className={chip(f.purposes.includes(p))}>{p}</button>)}</div></div>}
            {step === 2 && <div className="mt-5"><p className="mb-3 text-sm text-ink-2">Used to route and report your enquiry.</p><div className="flex flex-wrap gap-2">{ENQUIRY_TYPES.map((p) => <button key={p} type="button" onClick={() => toggle("types", p)} aria-pressed={f.types.includes(p)} className={chip(f.types.includes(p))}>{p}</button>)}</div></div>}
            {step === 3 && (<div className="mt-5 flex flex-col gap-4">
              {f.drugs.map((d, i) => (
                <motion.div layout key={i} className="grid gap-3 rounded-2xl bg-surface-2 p-4 sm:grid-cols-[2fr_1fr_1fr_auto]">
                  <Field label={i ? `Medicine ${i + 1}` : "Generic or brand name"} required={i === 0} value={d.name} onChange={(e) => set("drugs", f.drugs.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} />
                  <Field label="Strength" value={d.strength} onChange={(e) => set("drugs", f.drugs.map((x, k) => (k === i ? { ...x, strength: e.target.value } : x)))} />
                  <Field label="Dosage form" value={d.form} onChange={(e) => set("drugs", f.drugs.map((x, k) => (k === i ? { ...x, form: e.target.value } : x)))} />
                  {i > 0 && <button aria-label="Remove medicine" onClick={() => set("drugs", f.drugs.filter((_, k) => k !== i))} className="self-end rounded-full p-2 text-ink-3 hover:bg-surface hover:text-bad"><X size={16} /></button>}
                </motion.div>
              ))}
              {f.drugs.length < 6 && <button type="button" onClick={() => set("drugs", [...f.drugs, { name: "", strength: "", form: "" }])} className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary"><Plus size={15} />Add another medicine</button>}
              <Area label="Your exact question" required rows={5} value={f.question} onChange={(e) => set("question", e.target.value)} hint="Be specific. What do you need to know, and what decision will it inform?" />
              <Area label="Background / context (optional)" rows={3} value={f.background} onChange={(e) => set("background", e.target.value)} hint="Do not include patient names, hospital numbers or identifying images." />
              <Area label="Attachment notes (optional)" rows={2} value={f.attachmentNotes} onChange={(e) => set("attachmentNotes", e.target.value)} hint="File uploads can be added by the DIU after triage. Describe any documents you can share (de-identified)." />
            </div>)}
            {step === 4 && (<div className="mt-5 grid gap-4 sm:grid-cols-3">
              <p className="text-sm text-ink-2 sm:col-span-3">Only what is relevant, and no direct identifiers.</p>
              <Field label="Age" value={f.patient.age} onChange={(e) => set("patient", { ...f.patient, age: e.target.value })} /><Select label="Sex" value={f.patient.sex} onChange={(e) => set("patient", { ...f.patient, sex: e.target.value })} options={["", "Female", "Male", "Not stated"]} /><Field label="Weight (kg)" value={f.patient.weight} onChange={(e) => set("patient", { ...f.patient, weight: e.target.value })} />
              {f.purposes.includes("Pregnancy / lactation") && <Select label="Pregnancy / lactation" className="sm:col-span-3" value={f.patient.pregnancy} onChange={(e) => set("patient", { ...f.patient, pregnancy: e.target.value })} options={["", "Pregnant (trimester unknown)", "Pregnant, 1st trimester", "Pregnant, 2nd trimester", "Pregnant, 3rd trimester", "Breastfeeding", "Planning pregnancy"]} />}
              <Area label="Diagnosis / indication" className="sm:col-span-3" rows={2} value={f.patient.diagnosis} onChange={(e) => set("patient", { ...f.patient, diagnosis: e.target.value })} />
              <Area label="Current medicines" className="sm:col-span-3" rows={2} value={f.patient.medicines} onChange={(e) => set("patient", { ...f.patient, medicines: e.target.value })} />
              <Field label="Allergies" className="sm:col-span-3" value={f.patient.allergies} onChange={(e) => set("patient", { ...f.patient, allergies: e.target.value })} />
              <Field label="Relevant labs" className="sm:col-span-3" value={f.patient.labs} onChange={(e) => set("patient", { ...f.patient, labs: e.target.value })} /><Field label="Renal / hepatic considerations" className="sm:col-span-3" value={f.patient.organ} onChange={(e) => set("patient", { ...f.patient, organ: e.target.value })} />
            </div>)}
            {step === 5 && (<div className="mt-5 flex flex-col gap-4">
              <div className="grid gap-3 sm:grid-cols-2">{URGENCY.map((u) => (
                <label key={u.value} className={`relative cursor-pointer rounded-2xl border p-4 transition-all ${f.urgency === u.value ? "border-primary bg-primary-tint ring-2 ring-primary/30" : "hover:border-primary/40"}`}>
                  <input type="radio" name="urg" className="sr-only" checked={f.urgency === u.value} onChange={() => set("urgency", u.value)} /><b className="text-sm">{u.label}</b><span className="mt-1 block text-xs text-ink-2">{u.hint}</span>
                </label>))}</div>
              <AnimatePresence>{f.urgency === "emergency" && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="rounded-2xl border-2 border-bad bg-[var(--bad-tint)] p-4 text-sm text-bad"><b>If there is an immediate risk to a patient, stop and use the emergency pathway now.</b><p className="mt-1">{escalation}</p><label className="mt-3 flex items-start gap-2 font-semibold"><input type="checkbox" checked={f.ack} onChange={(e) => set("ack", e.target.checked)} className="mt-1" />I have contacted the hospital clinical team or emergency unit.</label></div></motion.div>}</AnimatePresence>
              <div className="grid gap-4 sm:grid-cols-2"><Select label="Notify me by" value={f.notifyBy} onChange={(e) => set("notifyBy", e.target.value)} options={[{ value: "both", label: "Email and in-app" }, { value: "email", label: "Email only" }, { value: "inapp", label: "In-app only" }]} /><Field label="Requested deadline (optional)" type="date" value={f.deadline} onChange={(e) => set("deadline", e.target.value)} /></div>
              <p className="text-xs text-ink-3">{guidance}</p>
            </div>)}
            {step === 6 && (<div className="mt-5 flex flex-col gap-4">
              <dl className="grid gap-px overflow-hidden rounded-2xl border bg-line text-sm sm:grid-cols-2">{[["Requester", `${f.requester.name} (${f.requester.category})`], ["Email", f.requester.email], ["Purpose", f.purposes.join(", ")], ["Type", f.types.join(", ")], ["Medicines", f.drugs.filter((d) => d.name).map((d) => [d.name, d.strength, d.form].filter(Boolean).join(" ")).join("; ")], ["Urgency", URGENCY.find((u) => u.value === f.urgency)?.label ?? ""]].map(([k, v]) => <div key={k} className="bg-surface p-3"><dt className="text-xs font-bold text-ink-3">{k}</dt><dd className="mt-0.5 font-medium">{v}</dd></div>)}<div className="bg-surface p-3 sm:col-span-2"><dt className="text-xs font-bold text-ink-3">Question</dt><dd className="mt-0.5 whitespace-pre-wrap">{f.question}</dd></div></dl>
              {[["privacy", "I have read the privacy notice and understand how my data is used. I have not included patient names or hospital numbers."], ["accuracy", "The information I provided is accurate to the best of my knowledge."]].map(([k, t]) => <label key={k} className="flex items-start gap-2.5 text-sm"><input type="checkbox" className="mt-1" checked={f[k as "privacy"]} onChange={(e) => set(k as "privacy", e.target.checked)} />{t}</label>)}
              <label className="flex items-start gap-2.5 text-sm"><input type="checkbox" className="mt-1" checked={f.notifications} onChange={(e) => set("notifications", e.target.checked)} />I agree to receive service notifications about this enquiry.</label>
            </div>)}
          </motion.div>
        </AnimatePresence>
        <AnimatePresence>{err && <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="mt-5 rounded-xl bg-[var(--bad-tint)] px-4 py-2.5 text-sm font-semibold text-bad">{err}</motion.p>}</AnimatePresence>
        <div className="mt-7 flex items-center justify-between">
          <Button variant="ghost" onClick={back} disabled={step === 0}><ArrowLeft size={15} />Back</Button>
          {step < 6 ? <Button onClick={next}>Continue<ArrowRight size={15} /></Button> : <Button onClick={submit} loading={busy} variant="teal">Submit enquiry</Button>}
        </div>
      </div>
      <button onClick={() => go("/track-request")} className="mt-4 block text-sm font-semibold text-primary underline">Already submitted? Track an enquiry</button>
    </div>
  );
}
