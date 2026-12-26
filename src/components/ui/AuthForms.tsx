"use client";
import { useEffect, useState } from "react";
import { RxForm } from "./RxForm";
import { createContext, useContext } from "react";
import { motion } from "motion/react";
import { PharmaScene, Icon } from "@/components/motion/Pharma";
import { Flame, MessagesSquare, FileSearch } from "lucide-react";
import { Button } from "./Button";
import { Field, Select } from "./Field";
import { api } from "@/lib/client";
import { REQUESTER_CATEGORIES } from "@/lib/constants";
import { useToast } from "@/components/motion/Providers";
import { TLink } from "@/components/motion/TLink";

export const BareAuth = createContext(false);
const Shell = ({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) => {
  const bare = useContext(BareAuth);
  const head = <><h1 className="font-display text-3xl font-extrabold">{title}</h1><p className="mt-1.5 text-sm text-ink-2">{sub}</p><div className="mt-6"><RxForm title="Your health pass">{children}</RxForm></div></>;
  if (bare) return <div>{head}</div>;
  return (
  <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[32px] border bg-surface md:grid-cols-2">
    <div className="relative flex flex-col justify-between gap-8 overflow-hidden bg-[#04201a] p-7 text-white md:p-10">
      <img src="/fmck-logo.png" alt="FMC Keffi" className="relative h-20 w-20 rounded-full bg-white p-1" />
      <PharmaScene />
      <p className="h-display relative text-3xl md:text-4xl">Good medicine starts with a good question.</p>
      <ul className="relative hidden flex-col gap-4 md:flex">
        {([[Flame, "Keep your Daily Dose streak"], [MessagesSquare, "Join the discussions"], [FileSearch, "Track your enquiries"]] as const).map(([Icon, t], i) => (
          <motion.li key={t} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.12 }} className="flex items-center gap-3 font-semibold"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-[#f5b931]"><Icon size={20} /></span>{t}</motion.li>))}
      </ul>
    </div>
    <div className="relative self-center overflow-hidden p-7 md:p-10"><span aria-hidden className="drift pointer-events-none absolute -right-4 -top-2 text-primary opacity-20"><Icon k="blister" size={120} /></span><span aria-hidden className="drift pointer-events-none absolute -bottom-3 right-6 text-primary opacity-20" style={{ animationDuration: "9s" }}><Icon k="capsule" size={90} /></span><h1 className="font-display text-3xl font-extrabold">{title}</h1><p className="mt-1.5 text-sm text-ink-2">{sub}</p><div className="mt-6">{children}</div></div>
  </motion.div>
  );
}
const hardNav = (to: string) => { window.location.href = to; };

export function LoginForm({ next }: { next?: string }) {
  const toast = useToast();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  return (
    <Shell title="Welcome back" sub="Sign in to track enquiries, save resources and join discussions.">
      <form className="flex flex-col gap-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(""); try { const r = await api<{ staff: boolean }>("/api/auth/login", { body: { email, password } }); hardNav(next && next.startsWith("/") ? next : r.staff ? "/admin" : "/account"); } catch (x) { setErr((x as Error).message); toast((x as Error).message, "error"); } setBusy(false); }}>
        <Field label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={err || undefined} />
        <Button loading={busy} size="lg">Sign in</Button>
      </form>
      <div className="mt-5 flex justify-between text-sm"><TLink href="/forgot-password" className="font-semibold text-primary">Forgot password?</TLink><TLink href="/register" className="font-semibold text-primary">Create account</TLink></div>
    </Shell>
  );
}

export function RegisterForm() {
  const toast = useToast();
  const [f, setF] = useState({ name: "", email: "", password: "", designation: "Pharmacist", institution: "" }); const [busy, setBusy] = useState(false);
  const strength = Math.min(4, [/.{10,}/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(f.password)).length);
  return (
    <Shell title="Create your account" sub="Free. Lets you track enquiries and take part in the community.">
      <form className="flex flex-col gap-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/auth/register", { body: f }); hardNav("/account"); } catch (x) { toast((x as Error).message, "error"); } setBusy(false); }}>
        <Field label="Full name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Field label="Email" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <div><Field label="Password" type="password" required minLength={10} autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} hint="At least 10 characters." />
          <div className="mt-2 flex gap-1" aria-hidden>{[0, 1, 2, 3].map((i) => <motion.span key={i} className="h-1.5 flex-1 rounded-full" animate={{ backgroundColor: i < strength ? (strength < 3 ? "var(--warn)" : "var(--ok)") : "var(--surface-2)" }} />)}</div></div>
        <Select label="I am a" value={f.designation} onChange={(e) => setF({ ...f, designation: e.target.value })} options={REQUESTER_CATEGORIES} />
        <Field label="Institution (optional)" value={f.institution} onChange={(e) => setF({ ...f, institution: e.target.value })} />
        <p className="text-xs text-ink-3">Choosing a professional role does not give you a verified badge. Verification is a separate manual check.</p>
        <Button loading={busy} size="lg">Create account</Button>
      </form>
      <p className="mt-5 text-sm">Already registered? <TLink href="/login" className="font-semibold text-primary">Sign in</TLink></p>
    </Shell>
  );
}

export function ForgotForm() {
  const [email, setEmail] = useState(""); const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  return (
    <Shell title="Reset password" sub="We will email you a secure link if the account exists.">
      {done ? <p className="rounded-xl bg-[var(--ok-tint)] p-4 text-sm font-semibold text-ok">If that email exists, a reset link has been sent. Check your inbox.</p> :
        <form className="flex flex-col gap-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/auth/forgot-password", { body: { email } }); setDone(true); } catch {} setBusy(false); }}><Field label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /><Button loading={busy}>Send reset link</Button></form>}
    </Shell>
  );
}

export function ResetForm({ token }: { token: string }) {
  const toast = useToast(); const [p, setP] = useState(""); const [busy, setBusy] = useState(false);
  return (
    <Shell title="Choose a new password" sub="Use at least 10 characters.">
      <form className="flex flex-col gap-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/auth/reset-password", { body: { token, password: p } }); toast("Password updated. Please sign in."); hardNav("/login"); } catch (x) { toast((x as Error).message, "error"); } setBusy(false); }}><Field label="New password" type="password" required minLength={10} value={p} onChange={(e) => setP(e.target.value)} /><Button loading={busy}>Update password</Button></form>
    </Shell>
  );
}

export function VerifyEmail({ token }: { token: string }) {
  const [state, setState] = useState<"busy" | "ok" | "bad">("busy");
  useEffect(() => { api("/api/auth/verify-email", { body: { token } }).then(() => setState("ok")).catch(() => setState("bad")); }, [token]);
  return <Shell title={state === "ok" ? "Email verified" : state === "bad" ? "Link not valid" : "Verifying…"} sub={state === "ok" ? "Thank you. Your email address is confirmed." : state === "bad" ? "This verification link is invalid or has already been used." : "One moment."}><Button href="/account">Go to my account</Button></Shell>;
}
