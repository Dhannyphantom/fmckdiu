"use client";
import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import { Button } from "./Button";
import { Field, Area, Select } from "./Field";
import { StatusBadge } from "./StatusBadge";
import { api } from "@/lib/client";
import { REQUESTER_CATEGORIES } from "@/lib/constants";
import { useToast } from "@/components/motion/Providers";
import { fmtDate } from "@/lib/format";

type U = { name: string; email: string; designation?: string; institution?: string; department?: string; bio?: string; phone?: string; interests?: string; verificationStatus: string; prefs?: { email: boolean } };
export function ProfileForm({ user, requests }: { user: U; requests: { _id: string; status: string; createdAt: string; reason?: string }[] }) {
  const toast = useToast();
  const [f, setF] = useState({ name: user.name, designation: user.designation ?? "Pharmacist", institution: user.institution ?? "", department: user.department ?? "", bio: user.bio ?? "", phone: user.phone ?? "", interests: user.interests ?? "", email: user.prefs?.email ?? true });
  const [v, setV] = useState({ licenseBody: "", licenseNumber: "", evidenceNote: "" }); const [vs, setVs] = useState(user.verificationStatus);
  return (
    <div className="flex flex-col gap-6">
      <form className="card grid gap-4 p-6 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); try { const { email, ...rest } = f; await api("/api/users/me", { method: "PATCH", body: { ...rest, prefs: { email } } }); toast("Profile saved"); } catch (x) { toast((x as Error).message, "error"); } }}>
        <h2 className="font-display text-xl font-extrabold sm:col-span-2">Profile</h2>
        <Field label="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /><Field label="Email" value={user.email} disabled />
        <Select label="Professional / learner designation" value={f.designation} onChange={(e) => setF({ ...f, designation: e.target.value })} options={REQUESTER_CATEGORIES} /><Field label="Institution" value={f.institution} onChange={(e) => setF({ ...f, institution: e.target.value })} />
        <Field label="Department" value={f.department} onChange={(e) => setF({ ...f, department: e.target.value })} /><Field label="Areas of interest" value={f.interests} onChange={(e) => setF({ ...f, interests: e.target.value })} />
        <Area label="Short bio" className="sm:col-span-2" rows={3} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={f.email} onChange={(e) => setF({ ...f, email: e.target.checked })} />Send me email notifications</label>
        {vs === "verified" && <p className="text-xs text-ink-3 sm:col-span-2">Changing your designation or institution will require re-verification.</p>}
        <div className="sm:col-span-2"><Button>Save profile</Button></div>
      </form>
      <div className="card p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-extrabold"><BadgeCheck className="text-primary" />Professional verification <StatusBadge status={vs} /></h2>
        <p className="mt-1 text-sm text-ink-2">A DIU reviewer checks your credentials manually. Your licence details are visible only to authorised verifiers and never shown publicly.</p>
        {vs !== "verified" && vs !== "pending" && (
          <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); try { await api("/api/verification", { body: v }); setVs("pending"); toast("Verification request submitted"); } catch (x) { toast((x as Error).message, "error"); } }}>
            <Field label="Licensing body" required placeholder="e.g. Pharmacists Council / MDCN / NMCN" value={v.licenseBody} onChange={(e) => setV({ ...v, licenseBody: e.target.value })} /><Field label="Registration / licence number" required value={v.licenseNumber} onChange={(e) => setV({ ...v, licenseNumber: e.target.value })} />
            <Area label="Anything else that helps (optional)" className="sm:col-span-2" rows={2} value={v.evidenceNote} onChange={(e) => setV({ ...v, evidenceNote: e.target.value })} /><div className="sm:col-span-2"><Button>Submit for verification</Button></div>
          </form>)}
        {requests.length > 0 && <ul className="mt-4 divide-y text-sm">{requests.map((r) => <li key={r._id} className="flex items-center justify-between py-2"><span>{fmtDate(r.createdAt)}{r.reason ? ` · ${r.reason}` : ""}</span><StatusBadge status={r.status === "approved" ? "verified" : r.status === "more-info" ? "pending" : r.status} label={r.status} /></li>)}</ul>}
      </div>
    </div>
  );
}
