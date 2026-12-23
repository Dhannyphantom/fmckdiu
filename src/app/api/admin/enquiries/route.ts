import { route, ok } from "@/lib/api";
import { db } from "@/lib/db";
import { canSeeEnquiry } from "@/lib/enquiry-access";

export const GET = route({ perm: "enquiry:view" }, async ({ req, user }) => {
  const sp = req.nextUrl.searchParams;
  const f: Record<string, unknown> = {};
  for (const k of ["status", "urgency"]) if (sp.get(k)) f[k] = sp.get(k);
  if (sp.get("mine") === "1") f.assignedTo = user.id;
  let rows = (await db.find("enquiries", f, { sort: { createdAt: -1 } })).filter((e) => canSeeEnquiry(user, e));
  const q = sp.get("q")?.toLowerCase();
  if (q) rows = rows.filter((e) => [e.reference, e.drug, e.question, e.requester?.name, e.requester?.category].join(" ").toLowerCase().includes(q));
  if (sp.get("category")) rows = rows.filter((e) => e.requester?.category === sp.get("category"));
  if (sp.get("flagged") === "1") rows = rows.filter((e) => e.flagged);
  const now = Date.now();
  const staff = await db.find("users", { roles: { $in: ["coordinator", "pharmacist", "reviewer", "admin", "superadmin"] } });
  const nm = Object.fromEntries(staff.map((s) => [s._id, s.name]));
  return ok(rows.map((e) => ({
    id: e._id, reference: e.reference, status: e.status, urgency: e.urgency, drug: e.drug, question: String(e.question).slice(0, 140),
    requester: e.requester?.name, category: e.requester?.category, createdAt: e.createdAt, flagged: !!e.flagged, isSample: !!e.isSample,
    assigned: (e.assignedTo ?? []).map((id: string) => nm[id] ?? "Staff"), dueAt: e.dueAt,
    overdue: !!e.dueAt && e.dueAt < new Date(now).toISOString() && !["Responded", "Closed", "Declined/referred"].includes(e.status),
  })));
});
