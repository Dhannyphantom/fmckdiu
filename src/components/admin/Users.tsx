"use client";
import { Check } from "lucide-react";
import { useState } from "react";
import { api, useFetch } from "@/lib/client";
import { Tabs } from "@/components/ui/Tabs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Area } from "@/components/ui/Field";
import { Panel, Table, Loading, Err, PageHead } from "./kit";
import { fmtDate } from "@/lib/format";
import { useToast } from "@/components/motion/Providers";
import { ROLES, ROLE_LABELS, PERMISSION_MATRIX, type Role } from "@/lib/rbac";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function UsersAdmin({ perms }: { perms: string[] }) {
  const [tab, setTab] = useState("users"); const toast = useToast(); const [q, setQ] = useState("");
  const users = useFetch<any[]>("/api/admin/users"); const ver = useFetch<any[]>(perms.includes("users:verify") ? "/api/admin/verification" : null);
  const [sel, setSel] = useState<any>(null); const [reason, setReason] = useState("");
  const pending = (ver.data ?? []).filter((v) => v.status === "pending");
  const patch = async (id: string, body: object) => { try { await api(`/api/admin/users/${id}`, { method: "PATCH", body }); toast("Updated"); users.reload(); } catch (x) { toast((x as Error).message, "error"); } };
  const decide = async (decision: string) => { try { await api(`/api/admin/verification/${sel._id}`, { body: { decision, reason } }); toast("Decision recorded"); setSel(null); setReason(""); ver.reload(); users.reload(); } catch (x) { toast((x as Error).message, "error"); } };
  return (
    <>
      <PageHead title="Users & verification" sub="Least-privilege roles. Verification is a manual check, never automatic." />
      <Tabs items={[{ value: "users", label: "All users" }, ...(perms.includes("users:verify") ? [{ value: "ver", label: "Verification queue", count: pending.length }] : []), { value: "roles", label: "Roles & permissions" }]} value={tab} onChange={setTab} className="mb-5" />
      {users.error && <Err msg={users.error} />}
      {tab === "users" && <Panel><input className="input mb-4 max-w-xs py-2" placeholder="Search name, email, institution" aria-label="Search users" value={q} onChange={(e) => setQ(e.target.value)} />{users.loading ? <Loading /> : <Table head={["User", "Roles", "Verification", "Status", "Joined", "Actions"]}>{(users.data ?? []).filter((u) => `${u.name} ${u.email} ${u.institution ?? ""}`.toLowerCase().includes(q.toLowerCase())).map((u) => <tr key={u._id}><td><b>{u.name}</b><span className="block text-xs text-ink-3">{u.email} · {u.designation}</span></td><td className="text-xs">{u.roles.map((r: Role) => ROLE_LABELS[r] ?? r).join(", ")}</td><td><StatusBadge status={u.verificationStatus ?? "unverified"} /></td><td><StatusBadge status={u.status} /></td><td className="text-xs">{fmtDate(u.createdAt)}</td><td className="whitespace-nowrap">{perms.includes("users:manage") && (u.status === "active" ? <Button size="sm" variant="ghost" onClick={() => patch(u._id, { status: "suspended" })}>Suspend</Button> : <Button size="sm" variant="soft" onClick={() => patch(u._id, { status: "active" })}>Reactivate</Button>)}{perms.includes("roles:assign") && <select aria-label={`Role for ${u.name}`} className="input ml-2 inline-block w-auto py-1 text-xs" value={u.roles[0]} onChange={(e) => patch(u._id, { roles: [e.target.value] })}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}</select>}</td></tr>)}</Table>}</Panel>}
      {tab === "ver" && <Panel><Table head={["Applicant", "Designation / institution", "Licence", "Submitted", "Status", ""]} empty={ver.data?.length ? undefined : "No requests."}>{(ver.data ?? []).map((v) => <tr key={v._id}><td><b>{v.userName}</b></td><td>{v.designation}<span className="block text-xs text-ink-3">{v.institution}</span></td><td>{v.licenseBody}<span className="block text-xs text-ink-3">{v.licenseNumber}</span></td><td className="text-xs">{fmtDate(v.createdAt)}</td><td><StatusBadge status={v.status === "approved" ? "verified" : v.status === "more-info" ? "pending" : v.status} label={v.status} /></td><td>{["pending", "more-info", "approved"].includes(v.status) && <Button size="sm" variant="soft" onClick={() => setSel(v)}>Decide</Button>}</td></tr>)}</Table><p className="mt-3 text-xs text-ink-3">Licence details are visible only to authorised verifiers. Every decision is audit logged.</p></Panel>}
      {tab === "roles" && <Panel title="Permission matrix (starting point: FMC Keffi must approve final roles)"><Table head={["Permission", ...ROLES.filter((r) => r !== "user").map((r) => ROLE_LABELS[r])]}>{Array.from(new Set(Object.values(PERMISSION_MATRIX).flat())).sort().map((p) => <tr key={p}><td className="font-mono text-xs">{p}</td>{ROLES.filter((r) => r !== "user").map((r) => <td key={r} className="text-center">{PERMISSION_MATRIX[r].includes(p) ? <span aria-label="Allowed" className="font-bold text-ok"><Check size={15} /></span> : <span aria-label="Not allowed" className="text-ink-3">–</span>}</td>)}</tr>)}</Table></Panel>}
      <Modal open={!!sel} onClose={() => setSel(null)} title={`Verification: ${sel?.userName ?? ""}`}>
        {sel && <><p className="text-sm text-ink-2">{sel.designation}, {sel.institution}. {sel.licenseBody} #{sel.licenseNumber}</p>{sel.evidenceNote && <p className="mt-2 rounded-xl bg-surface-2 p-3 text-sm">{sel.evidenceNote}</p>}
          <Area label="Reason / method (required except for approval)" className="mt-3" value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" variant="teal" onClick={() => decide("approve")}>Approve</Button><Button size="sm" variant="ghost" disabled={!reason.trim()} onClick={() => decide("more-info")}>Request more info</Button><Button size="sm" variant="ghost" disabled={!reason.trim()} onClick={() => decide("reject")}>Reject</Button>{sel.status === "approved" && <Button size="sm" variant="danger" disabled={!reason.trim()} onClick={() => decide("revoke")}>Revoke</Button>}</div></>}
      </Modal>
    </>
  );
}
