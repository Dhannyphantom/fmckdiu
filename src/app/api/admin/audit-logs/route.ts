import { route, ok } from "@/lib/api";
import { db } from "@/lib/db";
export const GET = route({ perm: "audit:view" }, async ({ req }) => {
  const q = req.nextUrl.searchParams.get("q")?.toLowerCase();
  const [logs, users] = await Promise.all([db.find("auditLogs", {}, { sort: { timestamp: -1 }, limit: 500 }), db.find("users")]);
  const um = Object.fromEntries(users.map((u) => [u._id, u.name]));
  let rows = logs.map((l) => ({ ...l, actor: l.actorId ? um[l.actorId] ?? "Unknown" : "System/guest" })) as (typeof logs[number] & { actor: string })[];
  if (q) rows = rows.filter((l) => `${l.action} ${l.resourceType} ${l.actor}`.toLowerCase().includes(q));
  return ok(rows);
});
